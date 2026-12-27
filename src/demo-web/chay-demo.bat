@echo off
rem Bam dup tep nay de chay demo voi CSDL PostgreSQL tren may (can cai Node.js 20 tro len)
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Chua co Node.js. Tai tai https://nodejs.org roi chay lai.
  pause
  exit /b 1
)
if not exist node_modules\@electric-sql\pglite (
  echo Dang cai thu vien, chi can lam mot lan...
  call npm install
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
start "" /min cmd /c "timeout /t 6 /nobreak >nul & start http://localhost:8080"
node may-chu\may-chu.js
pause
