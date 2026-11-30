@echo off
chcp 65001 >nul
echo ===================================================
echo   KHOI DONG DU AN LARAVEL 10 - TU DONG CAI DAT
echo ===================================================

if not exist "vendor\autoload.php" (
    echo [1/4] Dang cai dat thu vien Composer ^(composer install^)...
    call composer install
    if errorlevel 1 (
        echo [LOI] Khong the chay composer install. Hay kiem tra Composer va PHP >= 8.1!
        pause
        exit /b 1
    )
) else (
    echo [1/4] Thu muc vendor da ton tai, bo qua composer install.
)

if not exist ".env" (
    echo [2/4] Tao file .env tu .env.example...
    copy .env.example .env >nul
    echo [3/4] Tao APP_KEY...
    php artisan key:generate
) else (
    echo [2/4] File .env da ton tai.
)

echo [4/4] Chay migration va tao du lieu mau ^(Hay dam bao MySQL trong XAMPP da bat^)...
php artisan migrate --seed

echo.
echo ===================================================
echo   DANG MO SERVER TAI: http://127.0.0.1:8000
echo ===================================================
php artisan serve
pause
