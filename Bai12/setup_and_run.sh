#!/bin/bash
echo "==================================================="
echo "  KHOI DONG DU AN LARAVEL 11 - TU DONG CAI DAT"
echo "==================================================="

if [ ! -f "vendor/autoload.php" ]; then
    echo "[1/4] Dang cai dat thu vien Composer (composer install)..."
    composer install || exit 1
fi

if [ ! -f ".env" ]; then
    echo "[2/4] Tao file .env tu .env.example..."
    cp .env.example .env
    echo "[3/4] Tao APP_KEY..."
    php artisan key:generate
fi

echo "[4/4] Chay migration va tao du lieu mau..."
php artisan migrate --seed

echo "Dang mo server tai: http://127.0.0.1:8000"
php artisan serve
