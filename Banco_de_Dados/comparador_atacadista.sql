CREATE DATABASE IF NOT EXISTS comparador_atacadista CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE comparador_atacadista;

CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS suppliers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL UNIQUE,
  website_url VARCHAR(500) NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(220) NOT NULL,
  brand VARCHAR(160) NULL,
  category_id INT NULL,
  image_url VARCHAR(1000) NULL,
  normalized_name VARCHAR(240) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(id),
  INDEX idx_products_name (name), INDEX idx_products_brand (brand)
);
CREATE TABLE IF NOT EXISTS product_offers (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  supplier_id INT NOT NULL,
  price DECIMAL(12,2) NOT NULL,
  package_quantity VARCHAR(100) NOT NULL,
  unit_price VARCHAR(100) NULL,
  availability VARCHAR(160) NULL,
  product_url VARCHAR(1000) NULL,
  collected_at DATETIME NOT NULL,
  source_reference VARCHAR(500) NULL,
  CONSTRAINT fk_offer_product FOREIGN KEY (product_id) REFERENCES products(id),
  CONSTRAINT fk_offer_supplier FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
  INDEX idx_offer_product_date (product_id,collected_at), INDEX idx_offer_supplier (supplier_id)
);
CREATE TABLE IF NOT EXISTS keywords (
  id INT AUTO_INCREMENT PRIMARY KEY,
  keyword VARCHAR(120) NOT NULL UNIQUE,
  category_id INT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  CONSTRAINT fk_keywords_category FOREIGN KEY (category_id) REFERENCES categories(id)
);
CREATE TABLE IF NOT EXISTS scrape_runs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  supplier_id INT NOT NULL,
  started_at DATETIME NOT NULL,
  finished_at DATETIME NULL,
  status ENUM('running','success','partial','failed') NOT NULL DEFAULT 'running',
  products_found INT NOT NULL DEFAULT 0,
  message TEXT NULL,
  CONSTRAINT fk_runs_supplier FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
);
CREATE TABLE IF NOT EXISTS users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS favorites (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  product_id INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_product (user_id,product_id),
  CONSTRAINT fk_favorite_product FOREIGN KEY (product_id) REFERENCES products(id),
  CONSTRAINT fk_favorite_user FOREIGN KEY (user_id) REFERENCES users(id)
);

INSERT IGNORE INTO categories(name) VALUES
('Massas'),('Laticínios'),('Arroz e Feijão'),('Bebidas'),('Carnes'),('Óleos'),('Limpeza'),('Higiene'),('Mercearia'),('Congelados');
INSERT IGNORE INTO suppliers(name) VALUES
('Assaí Atacadista'),('Atacadão'),('Supermercados BH'),('Atacado Vem'),
('OK Superatacado'),('Casagrande Supermercados'),('Soares Atacado'),('Vix Atacado');
INSERT IGNORE INTO keywords(keyword,category_id)
SELECT k.keyword,c.id FROM (
 SELECT 'macarrão' keyword,'Massas' category UNION ALL SELECT 'espaguete','Massas' UNION ALL
 SELECT 'penne','Massas' UNION ALL SELECT 'lasanha','Massas' UNION ALL
 SELECT 'leite','Laticínios' UNION ALL SELECT 'queijo','Laticínios' UNION ALL
 SELECT 'manteiga','Laticínios' UNION ALL SELECT 'requeijão','Laticínios' UNION ALL
 SELECT 'arroz','Arroz e Feijão' UNION ALL SELECT 'feijão','Arroz e Feijão' UNION ALL
 SELECT 'açúcar','Mercearia' UNION ALL SELECT 'farinha','Mercearia' UNION ALL
 SELECT 'suco','Bebidas' UNION ALL SELECT 'refrigerante','Bebidas' UNION ALL SELECT 'água','Bebidas' UNION ALL
 SELECT 'frango','Carnes' UNION ALL SELECT 'carne bovina','Carnes' UNION ALL SELECT 'linguiça','Carnes' UNION ALL
 SELECT 'óleo','Óleos' UNION ALL SELECT 'molho de tomate','Mercearia' UNION ALL
 SELECT 'milho','Mercearia' UNION ALL SELECT 'ervilha','Mercearia'
) k LEFT JOIN categories c ON c.name=k.category;

-- Não há preços fictícios inseridos nesta base. Os preços devem vir das coletas reais.
