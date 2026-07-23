@echo off

:: 设置工作目录为脚本所在目录
cd /d "%~dp0"

echo 创建分类文件夹...
mkdir "奇数视频" 2>nul
mkdir "偶数视频" 2>nul

echo 开始分类视频文件...

:: 遍历所有MP4文件
for %%f in (*.MP4) do (
    set "fn=%%f"
    setlocal enabledelayedexpansion
    set "num=!fn:_C=!"
    set "num=!num:.MP4=!"
    set /a "n=!num!"
    set /a "r=!n!%%2"
    if !r! equ 1 (
        echo 移动奇数文件: %%f
        move "%%f" "奇数视频\" >nul
    ) else (
        echo 移动偶数文件: %%f
        move "%%f" "偶数视频\" >nul
    )
    endlocal
)

echo 分类完成！
pause
