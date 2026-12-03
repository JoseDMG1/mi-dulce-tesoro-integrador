-- =============================================================
-- Mi Dulce Tesoro - Database initialization script
-- Runs automatically on first MySQL container startup
-- =============================================================


-- -------------------------------------------------------------
-- Tables
-- -------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `payment_method` (
  `id` VARCHAR(255) NOT NULL,
  `name` VARCHAR(255) NOT NULL UNIQUE,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `payment_type` (
  `id` VARCHAR(255) NOT NULL,
  `name` VARCHAR(255) NOT NULL UNIQUE,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `category` (
  `id` VARCHAR(255) NOT NULL,
  `name` VARCHAR(255) NOT NULL UNIQUE,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `product` (
  `id` VARCHAR(255) NOT NULL,
  `name` VARCHAR(255) NOT NULL UNIQUE,
  `price` DOUBLE NOT NULL,
  `img` VARCHAR(255) NOT NULL DEFAULT '/images/product-default.png',
  `categoryId` VARCHAR(255) NOT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `FK_product_category` FOREIGN KEY (`categoryId`) REFERENCES `category`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `sale` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `ticketCode` VARCHAR(255) NOT NULL,
  `paymentMethodId` VARCHAR(255) NOT NULL,
  `paymentTypeId` VARCHAR(255) NOT NULL DEFAULT 'B',
  `taxedOperation` DOUBLE NOT NULL,
  `igv` DOUBLE NOT NULL,
  `totalAmount` DOUBLE NOT NULL,
  `registerDatetime` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `dni` VARCHAR(255) NULL,
  `ruc` VARCHAR(255) NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `FK_sale_payment_method` FOREIGN KEY (`paymentMethodId`) REFERENCES `payment_method`(`id`),
  CONSTRAINT `FK_sale_payment_type` FOREIGN KEY (`paymentTypeId`) REFERENCES `payment_type`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `sale_product` (
  `id` VARCHAR(255) NOT NULL,
  `saleId` INT NOT NULL,
  `productId` VARCHAR(255) NOT NULL,
  `productQuantity` INT NOT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `FK_sale_product_sale` FOREIGN KEY (`saleId`) REFERENCES `sale`(`id`),
  CONSTRAINT `FK_sale_product_product` FOREIGN KEY (`productId`) REFERENCES `product`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `expense` (
  `id` VARCHAR(255) NOT NULL,
  `user` VARCHAR(255) NOT NULL,
  `registerDatetime` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `amount` DOUBLE NOT NULL,
  `location` VARCHAR(255) NOT NULL,
  `source` VARCHAR(255) NOT NULL,
  `description` TEXT NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `sale_history` (
  `id` VARCHAR(255) NOT NULL,
  `ticketCode` VARCHAR(255) NOT NULL,
  `productName` VARCHAR(255) NOT NULL,
  `productPrice` DOUBLE NOT NULL,
  `productCategoryName` VARCHAR(255) NOT NULL,
  `paymentMethodName` VARCHAR(255) NOT NULL,
  `paymentTypeName` VARCHAR(255) NOT NULL,
  `registerDatetime` TIMESTAMP NOT NULL,
  `productQuantity` INT NOT NULL,
  `dni` VARCHAR(255) NULL,
  `ruc` VARCHAR(255) NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -------------------------------------------------------------
-- Stored procedures
-- -------------------------------------------------------------

-- Get all sale records for a given month and category
DELIMITER //
CREATE PROCEDURE `get_sales_by_month_and_category`(
  IN p_year INT,
  IN p_month INT,
  IN p_category VARCHAR(255)
)
BEGIN
  SELECT
    sp.productQuantity AS productQuantity,
    p.price AS productPrice,
    p.name AS productName,
    c.name AS productCategoryName,
    s.ticketCode,
    pm.name AS paymentMethodName,
    pt.name AS paymentTypeName,
    s.registerDatetime,
    s.totalAmount AS totalAmount
  FROM sale_product sp
  INNER JOIN product p ON p.id = sp.productId
  INNER JOIN category c ON c.id = p.categoryId
  INNER JOIN sale s ON s.id = sp.saleId
  INNER JOIN payment_method pm ON pm.id = s.paymentMethodId
  INNER JOIN payment_type pt ON pt.id = s.paymentTypeId
  WHERE YEAR(s.registerDatetime) = p_year
    AND MONTH(s.registerDatetime) = p_month
    AND c.name = p_category
  ORDER BY s.registerDatetime DESC;
END //
DELIMITER ;

-- Get aggregated sales summary by product for a month, filtered by category or product name
DELIMITER //
CREATE PROCEDURE `get_sales_summary_by_month`(
  IN p_year INT,
  IN p_month INT,
  IN p_report_type INT,
  IN p_product_name VARCHAR(255)
)
BEGIN
  IF p_product_name IS NULL OR p_product_name = '' THEN
    SELECT
      p.name AS productName,
      SUM(sp.productQuantity) AS totalQuantitySale,
      SUM(sp.productQuantity * p.price) AS totalAmountSale
    FROM sale_product sp
    INNER JOIN product p ON p.id = sp.productId
    INNER JOIN sale s ON s.id = sp.saleId
    WHERE YEAR(s.registerDatetime) = p_year
      AND MONTH(s.registerDatetime) = p_month
    GROUP BY p.name
    ORDER BY totalAmountSale DESC;
  ELSE
    SELECT
      p.name AS productName,
      SUM(sp.productQuantity) AS totalQuantitySale,
      SUM(sp.productQuantity * p.price) AS totalAmountSale
    FROM sale_product sp
    INNER JOIN product p ON p.id = sp.productId
    INNER JOIN sale s ON s.id = sp.saleId
    WHERE YEAR(s.registerDatetime) = p_year
      AND MONTH(s.registerDatetime) = p_month
      AND p.name = p_product_name
    GROUP BY p.name
    ORDER BY totalAmountSale DESC;
  END IF;
END //
DELIMITER ;

-- Get aggregated sales summary by product for a month, filtered by category
DELIMITER //
CREATE PROCEDURE `get_sales_summary_by_month_and_category`(
  IN p_year INT,
  IN p_month INT,
  IN p_report_type INT,
  IN p_category VARCHAR(255)
)
BEGIN
  SELECT
    p.name AS productName,
    SUM(sp.productQuantity) AS totalQuantitySale,
    SUM(sp.productQuantity * p.price) AS totalAmountSale
  FROM sale_product sp
  INNER JOIN product p ON p.id = sp.productId
  INNER JOIN category c ON c.id = p.categoryId
  INNER JOIN sale s ON s.id = sp.saleId
  WHERE YEAR(s.registerDatetime) = p_year
    AND MONTH(s.registerDatetime) = p_month
    AND c.name = p_category
  GROUP BY p.name
  ORDER BY totalAmountSale DESC;
END //
DELIMITER ;

-- Get aggregated sales summary by payment method for a month (all together)
DELIMITER //
CREATE PROCEDURE `get_sales_summary_by_month_and_payment_method`(
  IN p_year INT,
  IN p_month INT,
  IN p_product_name VARCHAR(255)
)
BEGIN
  IF p_product_name IS NULL OR p_product_name = '' THEN
    SELECT
      pm.name AS paymentMethodName,
      SUM(sp.productQuantity) AS totalQuantitySale,
      SUM(sp.productQuantity * p.price) AS totalAmountSale
    FROM sale_product sp
    INNER JOIN product p ON p.id = sp.productId
    INNER JOIN sale s ON s.id = sp.saleId
    INNER JOIN payment_method pm ON pm.id = s.paymentMethodId
    WHERE YEAR(s.registerDatetime) = p_year
      AND MONTH(s.registerDatetime) = p_month
    GROUP BY pm.name
    ORDER BY totalAmountSale DESC;
  ELSE
    SELECT
      pm.name AS paymentMethodName,
      SUM(sp.productQuantity) AS totalQuantitySale,
      SUM(sp.productQuantity * p.price) AS totalAmountSale
    FROM sale_product sp
    INNER JOIN product p ON p.id = sp.productId
    INNER JOIN sale s ON s.id = sp.saleId
    INNER JOIN payment_method pm ON pm.id = s.paymentMethodId
    WHERE YEAR(s.registerDatetime) = p_year
      AND MONTH(s.registerDatetime) = p_month
      AND p.name = p_product_name
    GROUP BY pm.name
    ORDER BY totalAmountSale DESC;
  END IF;
END //
DELIMITER ;

-- Get aggregated sales summary by payment method for a month, filtered by category
DELIMITER //
CREATE PROCEDURE `get_sales_summary_by_month_and_payment_method_and_category`(
  IN p_year INT,
  IN p_month INT,
  IN p_category VARCHAR(255)
)
BEGIN
  SELECT
    pm.name AS paymentMethodName,
    SUM(sp.productQuantity) AS totalQuantitySale,
    SUM(sp.productQuantity * p.price) AS totalAmountSale
  FROM sale_product sp
  INNER JOIN product p ON p.id = sp.productId
  INNER JOIN category c ON c.id = p.categoryId
  INNER JOIN sale s ON s.id = sp.saleId
  INNER JOIN payment_method pm ON pm.id = s.paymentMethodId
  WHERE YEAR(s.registerDatetime) = p_year
    AND MONTH(s.registerDatetime) = p_month
    AND c.name = p_category
  GROUP BY pm.name
  ORDER BY totalAmountSale DESC;
END //
DELIMITER ;

-- -------------------------------------------------------------
-- Seed data (optional)
-- -------------------------------------------------------------

INSERT INTO `payment_method` (`id`, `name`) VALUES
  ('C', 'Efectivo'),
  ('T', 'Transferencia')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

INSERT INTO `payment_type` (`id`, `name`) VALUES
  ('B', 'Boleta'),
  ('F', 'Factura')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

-- =============================================================
-- SEED DEMO (Dulce IA con datos reales) - Mi Dulce Tesoro
-- Catálogo base para los registros de demostración.
-- =============================================================

-- Asegurar metodo y tipo de pago (FK de `sale`)
INSERT INTO `payment_method` (`id`, `name`) VALUES
  ('C', 'Efectivo'),
  ('T', 'Transferencia')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

INSERT INTO `payment_type` (`id`, `name`) VALUES
  ('B', 'Boleta'),
  ('F', 'Factura')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

-- Categorias demo
INSERT INTO `category` (`id`, `name`) VALUES
  ('cat-tartas', 'Tarta'),
  ('cat-cupcakes', 'Cupcake'),
  ('cat-galletas', 'Galleta'),
  ('cat-macarons', 'Macaron')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

-- Productos demo (FK category)
INSERT INTO `product` (`id`, `name`, `price`, `img`, `categoryId`) VALUES
  ('prod-selva-negra', 'Torta Selva Negra', 139.00, '/images/product-default.png', 'cat-tartas'),
  ('prod-cupcake-vainilla', 'Cupcake Vainilla', 8.00, '/images/product-default.png', 'cat-cupcakes'),
  ('prod-cupcake-chocolate', 'Cupcake Chocolate', 9.00, '/images/product-default.png', 'cat-cupcakes'),
  ('prod-galleta-decorada', 'Galleta Decorada', 7.00, '/images/product-default.png', 'cat-galletas'),
  ('prod-macarons', 'Macarons (caja x6)', 22.00, '/images/product-default.png', 'cat-macarons')
ON DUPLICATE KEY UPDATE `price` = VALUES(`price`);
