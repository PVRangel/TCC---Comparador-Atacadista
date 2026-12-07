"""Coletor configurável. Antes de habilitar uma fonte, valide termos, robots.txt e seletores."""
from __future__ import annotations
import argparse, json, os, re, time
from datetime import datetime
from pathlib import Path
from urllib.parse import quote, urljoin, urlparse
from urllib.robotparser import RobotFileParser
import requests
import mysql.connector
from bs4 import BeautifulSoup
from dotenv import load_dotenv

BASE = Path(__file__).resolve().parent
load_dotenv(BASE / '.env')


def text_of(node, selector):
    if not selector: return ''
    found = node.select_one(selector)
    return found.get_text(' ', strip=True) if found else ''


def attr_of(node, selector, attr):
    if not selector: return ''
    found = node.select_one(selector)
    return (found.get(attr) or '').strip() if found else ''


def parse_price(value):
    raw = re.sub(r'[^0-9,\.]+', '', value).replace('.', '').replace(',', '.')
    try: return round(float(raw), 2)
    except ValueError: return None


def robots_allowed(url, user_agent):
    parsed = urlparse(url)
    robots_url = f'{parsed.scheme}://{parsed.netloc}/robots.txt'
    parser = RobotFileParser(); parser.set_url(robots_url)
    try:
        response = requests.get(robots_url, headers={'User-Agent': user_agent}, timeout=10)
        if response.status_code == 404: return True
        response.raise_for_status(); parser.parse(response.text.splitlines())
        return parser.can_fetch(user_agent, url)
    except requests.RequestException:
        # Se não for possível verificar a política, não iniciar coleta automática.
        return False


def save_offer(connection, supplier_name, item, category):
    cursor = connection.cursor()
    cursor.execute('INSERT IGNORE INTO suppliers(name) VALUES(%s)', (supplier_name,))
    cursor.execute('SELECT id FROM suppliers WHERE name=%s', (supplier_name,)); supplier_id = cursor.fetchone()[0]
    cursor.execute('SELECT id FROM categories WHERE name=%s', (category,)); row = cursor.fetchone(); category_id = row[0] if row else None
    cursor.execute("SELECT id FROM products WHERE name=%s AND COALESCE(brand,'')=%s LIMIT 1", (item['name'], item['brand'] or ''))
    existing = cursor.fetchone()
    if existing:
        product_id = existing[0]
    else:
        cursor.execute('''INSERT INTO products(name,brand,category_id,image_url,normalized_name)
                          VALUES(%s,%s,%s,%s,%s)''', (item['name'], item['brand'] or None, category_id, item['image'] or None, item['name'].lower()))
        product_id = cursor.lastrowid
    # Evita regravar a mesma oferta: se o último preço registrado deste produto/fornecedor
    # for igual, apenas atualiza a data da coleta.
    cursor.execute('''SELECT id, price FROM product_offers WHERE product_id=%s AND supplier_id=%s
                      ORDER BY collected_at DESC LIMIT 1''', (product_id, supplier_id))
    last_offer = cursor.fetchone()
    if last_offer and float(last_offer[1]) == float(item['price']):
        cursor.execute('UPDATE product_offers SET collected_at=%s WHERE id=%s', (datetime.now(), last_offer[0]))
        connection.commit(); cursor.close()
        return False
    unit_price = ''
    match = re.search(r'([0-9]+(?:[.,][0-9]+)?)\s*(kg|g|l|ml)', item['package'].lower())
    if match:
        quantity = float(match.group(1).replace(',', '.')); unit = match.group(2)
        divisor = quantity / (1000 if unit in ('g','ml') else 1)
        if divisor > 0:
            unit_label = 'kg' if unit in ('kg','g') else 'L'
            unit_price = f"R$ {item['price']/divisor:.2f}/{unit_label}"
    cursor.execute('''INSERT INTO product_offers(product_id,supplier_id,price,package_quantity,unit_price,availability,product_url,collected_at,source_reference)
                      VALUES(%s,%s,%s,%s,%s,%s,%s,%s,%s)''', (product_id,supplier_id,item['price'],item['package'] or 'Não informado',unit_price,item['availability'] or None,item['url'] or None,datetime.now(),item['url'] or None))
    connection.commit(); cursor.close()
    return True


def main():
    parser = argparse.ArgumentParser(); parser.add_argument('keyword'); parser.add_argument('--category', default='Mercearia'); args = parser.parse_args()
    config = json.loads((BASE/'sources.json').read_text(encoding='utf-8'))
    ua = config.get('user_agent','ComparadorAtacadistaBot/1.0'); timeout = config.get('timeout_seconds',20)
    db = mysql.connector.connect(host=os.getenv('DB_HOST','localhost'),port=int(os.getenv('DB_PORT','3306')),database=os.getenv('DB_NAME','comparador_atacadista'),user=os.getenv('DB_USER','root'),password=os.getenv('DB_PASSWORD',''))
    session = requests.Session(); session.headers.update({'User-Agent':ua}); collected = 0
    try:
        for source in config['sources']:
            if not source.get('enabled') or not source.get('search_url'):
                print(f"PULADO: {source['name']} — URL/seletores ainda não configurados."); continue
            url = source['search_url'].format(query=quote(args.keyword))
            if not robots_allowed(url,ua):
                print(f"BLOQUEADO: não foi possível confirmar permissão em robots.txt: {source['name']}"); continue
            try:
                response=session.get(url,timeout=timeout); response.raise_for_status()
                soup=BeautifulSoup(response.text,'html.parser'); sel=source['selectors']; cards=soup.select(sel.get('card','')) if sel.get('card') else []
                for card in cards:
                    name=text_of(card,sel.get('name','')); price=parse_price(text_of(card,sel.get('price','')))
                    if not name or price is None: continue
                    link=attr_of(card,sel.get('link',''),'href'); image=attr_of(card,sel.get('image',''),'src')
                    item={'name':name,'price':price,'package':text_of(card,sel.get('package','')),'brand':text_of(card,sel.get('brand','')),'availability':text_of(card,sel.get('availability','')),'url':urljoin(url,link) if link else url,'image':urljoin(url,image) if image else ''}
                    if save_offer(db,source['name'],item,args.category): collected+=1
                print(f"OK: {source['name']} — {len(cards)} cartões lidos.")
            except requests.RequestException as exc: print(f"ERRO {source['name']}: {exc}")
            time.sleep(2)
    finally: db.close()
    print(f"Coleta finalizada. Ofertas inseridas: {collected}")

if __name__=='__main__': main()
