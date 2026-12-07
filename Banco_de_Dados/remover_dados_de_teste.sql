-- Remove tudo o que foi inserido por dados_de_teste.sql (itens marcados com "[TESTE]").
USE comparador_atacadista;
SET SQL_SAFE_UPDATES = 0;

DELETE f FROM favorites f JOIN products p ON p.id = f.product_id WHERE p.name LIKE '[TESTE]%';
DELETE po FROM product_offers po JOIN products p ON p.id = po.product_id WHERE p.name LIKE '[TESTE]%';
DELETE FROM products WHERE name LIKE '[TESTE]%';
DELETE FROM suppliers WHERE name LIKE '[TESTE]%';

SET SQL_SAFE_UPDATES = 1;

-- Conferência: deve retornar 0
SELECT COUNT(*) AS restantes FROM products WHERE name LIKE '[TESTE]%';
