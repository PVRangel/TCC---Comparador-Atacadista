-- ============================================================
-- DADOS DE TESTE (OPCIONAL) - apenas para ver o sistema funcionando
-- enquanto nenhuma fonte do scraper está habilitada.
--
-- Fornecedores e PREÇOS são FICTÍCIOS e marcados com "[TESTE]".
-- As marcas e fotos são de embalagens reais, usadas só para ilustrar;
-- os preços abaixo NÃO são preços reais desses produtos.
-- NÃO use estes dados nos resultados do TCC.
-- Fotos: FrontEnd/public/images/produtos/
-- Para apagar: execute remover_dados_de_teste.sql
-- Pode ser executado mais de uma vez (apaga o teste anterior antes).
-- ============================================================
USE comparador_atacadista;
SET SQL_SAFE_UPDATES = 0;

-- Remove um teste anterior, se existir
DELETE f FROM favorites f JOIN products p ON p.id = f.product_id WHERE p.name LIKE '[TESTE]%';
DELETE po FROM product_offers po JOIN products p ON p.id = po.product_id WHERE p.name LIKE '[TESTE]%';
DELETE FROM products WHERE name LIKE '[TESTE]%';
DELETE FROM suppliers WHERE name LIKE '[TESTE]%';

-- Fornecedores fictícios
INSERT INTO suppliers(name, website_url, active) VALUES
  ('[TESTE] Fornecedor A', NULL, TRUE),
  ('[TESTE] Fornecedor B', NULL, TRUE);

-- Produtos de teste (um por marca, com a foto correspondente)
INSERT INTO products(name, brand, category_id, image_url, normalized_name)
SELECT '[TESTE] Macarrão Espaguete', 'Pasta Mondo', id, '/images/produtos/macarrao-mondo.jpg', '[teste] macarrão espaguete' FROM categories WHERE name = 'Massas';
INSERT INTO products(name, brand, category_id, image_url, normalized_name)
SELECT '[TESTE] Macarrão Espaguete', 'Doğa', id, '/images/produtos/macarrao-doga.jpg', '[teste] macarrão espaguete' FROM categories WHERE name = 'Massas';
INSERT INTO products(name, brand, category_id, image_url, normalized_name)
SELECT '[TESTE] Leite UHT Integral', 'Frimesa', id, '/images/produtos/leite-frimesa.jpg', '[teste] leite uht integral' FROM categories WHERE name = 'Laticínios';
INSERT INTO products(name, brand, category_id, image_url, normalized_name)
SELECT '[TESTE] Leite UHT Integral', 'Tirol', id, '/images/produtos/leite-tirol.jpg', '[teste] leite uht integral' FROM categories WHERE name = 'Laticínios';
INSERT INTO products(name, brand, category_id, image_url, normalized_name)
SELECT '[TESTE] Arroz Branco Tipo 1', 'Tio Urbano', id, '/images/produtos/arroz-tio-urbano.jpg', '[teste] arroz branco tipo 1' FROM categories WHERE name = 'Arroz e Feijão';
INSERT INTO products(name, brand, category_id, image_url, normalized_name)
SELECT '[TESTE] Arroz Branco Tipo 1', 'Namorado', id, '/images/produtos/arroz-namorado.jpg', '[teste] arroz branco tipo 1' FROM categories WHERE name = 'Arroz e Feijão';

-- Ofertas fictícias: cada produto nos dois fornecedores, para a tela de comparação
INSERT INTO product_offers(product_id, supplier_id, price, package_quantity, unit_price, availability, product_url, collected_at, source_reference)
SELECT p.id, s.id, 4.99, '500 g', 'R$ 9.98/kg', 'Dado de teste', NULL, NOW(), 'dados_de_teste.sql'
FROM products p JOIN suppliers s ON s.name = '[TESTE] Fornecedor A' WHERE p.name = '[TESTE] Macarrão Espaguete' AND p.brand = 'Pasta Mondo';
INSERT INTO product_offers(product_id, supplier_id, price, package_quantity, unit_price, availability, product_url, collected_at, source_reference)
SELECT p.id, s.id, 5.29, '500 g', 'R$ 10.58/kg', 'Dado de teste', NULL, NOW(), 'dados_de_teste.sql'
FROM products p JOIN suppliers s ON s.name = '[TESTE] Fornecedor B' WHERE p.name = '[TESTE] Macarrão Espaguete' AND p.brand = 'Pasta Mondo';
INSERT INTO product_offers(product_id, supplier_id, price, package_quantity, unit_price, availability, product_url, collected_at, source_reference)
SELECT p.id, s.id, 5.49, '500 g', 'R$ 10.98/kg', 'Dado de teste', NULL, NOW(), 'dados_de_teste.sql'
FROM products p JOIN suppliers s ON s.name = '[TESTE] Fornecedor A' WHERE p.name = '[TESTE] Macarrão Espaguete' AND p.brand = 'Doğa';
INSERT INTO product_offers(product_id, supplier_id, price, package_quantity, unit_price, availability, product_url, collected_at, source_reference)
SELECT p.id, s.id, 5.19, '500 g', 'R$ 10.38/kg', 'Dado de teste', NULL, NOW(), 'dados_de_teste.sql'
FROM products p JOIN suppliers s ON s.name = '[TESTE] Fornecedor B' WHERE p.name = '[TESTE] Macarrão Espaguete' AND p.brand = 'Doğa';
INSERT INTO product_offers(product_id, supplier_id, price, package_quantity, unit_price, availability, product_url, collected_at, source_reference)
SELECT p.id, s.id, 5.49, '1 L', 'R$ 5.49/L', 'Dado de teste', NULL, NOW(), 'dados_de_teste.sql'
FROM products p JOIN suppliers s ON s.name = '[TESTE] Fornecedor A' WHERE p.name = '[TESTE] Leite UHT Integral' AND p.brand = 'Frimesa';
INSERT INTO product_offers(product_id, supplier_id, price, package_quantity, unit_price, availability, product_url, collected_at, source_reference)
SELECT p.id, s.id, 5.19, '1 L', 'R$ 5.19/L', 'Dado de teste', NULL, NOW(), 'dados_de_teste.sql'
FROM products p JOIN suppliers s ON s.name = '[TESTE] Fornecedor B' WHERE p.name = '[TESTE] Leite UHT Integral' AND p.brand = 'Frimesa';
INSERT INTO product_offers(product_id, supplier_id, price, package_quantity, unit_price, availability, product_url, collected_at, source_reference)
SELECT p.id, s.id, 5.89, '1 L', 'R$ 5.89/L', 'Dado de teste', NULL, NOW(), 'dados_de_teste.sql'
FROM products p JOIN suppliers s ON s.name = '[TESTE] Fornecedor A' WHERE p.name = '[TESTE] Leite UHT Integral' AND p.brand = 'Tirol';
INSERT INTO product_offers(product_id, supplier_id, price, package_quantity, unit_price, availability, product_url, collected_at, source_reference)
SELECT p.id, s.id, 6.19, '1 L', 'R$ 6.19/L', 'Dado de teste', NULL, NOW(), 'dados_de_teste.sql'
FROM products p JOIN suppliers s ON s.name = '[TESTE] Fornecedor B' WHERE p.name = '[TESTE] Leite UHT Integral' AND p.brand = 'Tirol';
INSERT INTO product_offers(product_id, supplier_id, price, package_quantity, unit_price, availability, product_url, collected_at, source_reference)
SELECT p.id, s.id, 24.90, '5 kg', 'R$ 4.98/kg', 'Dado de teste', NULL, NOW(), 'dados_de_teste.sql'
FROM products p JOIN suppliers s ON s.name = '[TESTE] Fornecedor A' WHERE p.name = '[TESTE] Arroz Branco Tipo 1' AND p.brand = 'Tio Urbano';
INSERT INTO product_offers(product_id, supplier_id, price, package_quantity, unit_price, availability, product_url, collected_at, source_reference)
SELECT p.id, s.id, 23.90, '5 kg', 'R$ 4.78/kg', 'Dado de teste', NULL, NOW(), 'dados_de_teste.sql'
FROM products p JOIN suppliers s ON s.name = '[TESTE] Fornecedor B' WHERE p.name = '[TESTE] Arroz Branco Tipo 1' AND p.brand = 'Tio Urbano';
INSERT INTO product_offers(product_id, supplier_id, price, package_quantity, unit_price, availability, product_url, collected_at, source_reference)
SELECT p.id, s.id, 27.50, '5 kg', 'R$ 5.50/kg', 'Dado de teste', NULL, NOW(), 'dados_de_teste.sql'
FROM products p JOIN suppliers s ON s.name = '[TESTE] Fornecedor A' WHERE p.name = '[TESTE] Arroz Branco Tipo 1' AND p.brand = 'Namorado';
INSERT INTO product_offers(product_id, supplier_id, price, package_quantity, unit_price, availability, product_url, collected_at, source_reference)
SELECT p.id, s.id, 26.90, '5 kg', 'R$ 5.38/kg', 'Dado de teste', NULL, NOW(), 'dados_de_teste.sql'
FROM products p JOIN suppliers s ON s.name = '[TESTE] Fornecedor B' WHERE p.name = '[TESTE] Arroz Branco Tipo 1' AND p.brand = 'Namorado';

SET SQL_SAFE_UPDATES = 1;

-- Conferência: deve listar 12 ofertas
SELECT p.name AS produto, p.brand AS marca, s.name AS fornecedor, po.price AS preco, po.package_quantity AS embalagem
FROM product_offers po JOIN products p ON p.id = po.product_id JOIN suppliers s ON s.id = po.supplier_id
WHERE p.name LIKE '[TESTE]%' ORDER BY p.name, p.brand, po.price;
