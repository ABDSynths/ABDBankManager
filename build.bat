@echo off
REM ABD Universal Bank Manager - Master Build Script (CHOC + libremidi)
REM Usage: build.bat [clean|generate|build|webui|all]

set PROJECT_DIR=%~dp0
cd /d "%PROJECT_DIR%"
set BUILD_TYPE=Release

set "VSWHERE=%ProgramFiles(x86)%\Microsoft Visual Studio\Installer\vswhere.exe"
set "CMAKE_VS_INSTANCE="
if exist "%VSWHERE%" (
    for /f "usebackq tokens=*" %%i in (`"%VSWHERE%" -latest -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath`) do set "CMAKE_VS_INSTANCE=%%i"
)
set "VS_INSTANCE_ARG="
if defined CMAKE_VS_INSTANCE set VS_INSTANCE_ARG=-DCMAKE_GENERATOR_INSTANCE="%CMAKE_VS_INSTANCE%"

set "SHARED_ASSETS=..\ABDShared\Assets"
if exist "%SHARED_ASSETS%" (
    if not exist "WebUI\vendor\images\models\thumbs" (
        if not exist "WebUI\vendor\images\models" mkdir "WebUI\vendor\images\models"
        mklink /J "WebUI\vendor\images\models\thumbs" "%SHARED_ASSETS%\models" >nul 2>nul
    )
    if not exist "WebUI\vendor\images\models\logos" (
        if not exist "WebUI\vendor\images\models" mkdir "WebUI\vendor\images\models"
        mklink /J "WebUI\vendor\images\models\logos" "%SHARED_ASSETS%\brands" >nul 2>nul
    )
    if exist "%SHARED_ASSETS%\styles" if not exist "WebUI\vendor\styles" (
        mklink /J "WebUI\vendor\styles" "%SHARED_ASSETS%\styles" >nul 2>nul
        if not exist "WebUI\vendor\styles" robocopy "%SHARED_ASSETS%\styles" "WebUI\vendor\styles" /E /NFL /NDL /NJH /NJS /nc /ns /np >nul
    )
    if exist "%SHARED_ASSETS%\icons" if not exist "WebUI\vendor\icons" (
        mklink /J "WebUI\vendor\icons" "%SHARED_ASSETS%\icons" >nul 2>nul
        if not exist "WebUI\vendor\icons" robocopy "%SHARED_ASSETS%\icons" "WebUI\vendor\icons" /E /NFL /NDL /NJH /NJS /nc /ns /np >nul
    )
)

if "%1"=="clean" (
    echo Cleaning build directories...
    if exist build rmdir /s /q build
    if exist dist rmdir /s /q dist
    exit /b 0
)

if "%1"=="generate" (
    echo Generating registry, contracts and build version...
    call npm run generate
    if errorlevel 1 exit /b 1
    exit /b 0
)

if "%1"=="webui" (
    echo Building WebUI...
    call npm run build:webui
    if errorlevel 1 exit /b 1
    exit /b 0
)

if "%1"=="build" (
    echo Building C++ targets...
    cmake -B build -S . -DCMAKE_BUILD_TYPE=%BUILD_TYPE% %VS_INSTANCE_ARG%
    if errorlevel 1 exit /b 1
    cmake --build build --config %BUILD_TYPE% --parallel
    if errorlevel 1 exit /b 1
    exit /b 0
)

echo ==========================================
echo ABD Universal Bank Manager - Full Build
echo ==========================================

echo.
echo [1/4] Generating contracts and build version...
call npm run generate
if errorlevel 1 (
    echo ERROR: Generation failed
    exit /b 1
)

echo.
echo [2/4] Building WebUI...
call npm run build:webui
if errorlevel 1 (
    echo ERROR: WebUI build failed
    exit /b 1
)

echo.
echo [3/4] Configuring CMake...
cmake -B build -S . -DCMAKE_BUILD_TYPE=%BUILD_TYPE% %VS_INSTANCE_ARG%
if errorlevel 1 (
    echo ERROR: CMake configure failed
    exit /b 1
)

echo.
echo [4/4] Building native targets...
cmake --build build --config %BUILD_TYPE% --parallel
if errorlevel 1 (
    echo ERROR: Build failed
    exit /b 1
)

echo.
echo ==========================================
echo BUILD SUCCESSFUL
echo ==========================================
echo Output: build\dry\%BUILD_TYPE%\ABDBankManager_DryApp.exe
