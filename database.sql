-- Run this in phpMyAdmin or: mysql -u root -p < database.sql

CREATE DATABASE IF NOT EXISTS fittrack;
USE fittrack;

CREATE TABLE IF NOT EXISTS meals (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    food_name  VARCHAR(150) NOT NULL,
    calories   INT NOT NULL DEFAULT 0,
    protein    FLOAT NOT NULL DEFAULT 0,
    carbs      FLOAT NOT NULL DEFAULT 0,
    fats       FLOAT NOT NULL DEFAULT 0,
    meal_date  DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS progress (
    id       INT AUTO_INCREMENT PRIMARY KEY,
    weight   FLOAT NOT NULL,
    body_fat FLOAT DEFAULT NULL,
    log_date DATE NOT NULL,
    notes    TEXT DEFAULT NULL
);

-- Sample meals
INSERT INTO meals (food_name, calories, protein, carbs, fats, meal_date) VALUES
('Grilled Chicken Breast', 335, 42, 0, 7, CURDATE()),
('Brown Rice (1 cup)', 215, 5, 45, 2, CURDATE()),
('Scrambled Eggs (3)', 280, 18, 2, 20, CURDATE());
