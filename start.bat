@echo off
echo ========================================
echo   Taisykla Kaunas - Svetaine paleidžiama
echo ========================================

:: Naudojame PHP iš vietinio php/ aplanko
set PHP_PATH=php\php.exe

echo Tikrinama PHP...
if exist %PHP_PATH% (
    echo PHP rastas. Paleidžiamas serveris...
    %PHP_PATH% -S 127.0.0.1:8000 -t .
) else (
    echo KLAIDA: php\php.exe nerastas!
    echo Patikrink, ar aplanke "php" yra failas php.exe
    pause
    exit
)

pause