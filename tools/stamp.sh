#!/bin/sh
# index.html 의 버전 표시(APP_BUILD)를 새로 바꿔요. 올리기 전에 실행하면, 열려 있던 휴대폰이 새 화면을 불러와요.
sed -i "s/const APP_BUILD='[^']*'/const APP_BUILD='b-$(date +%Y%m%d%H%M%S)'/" "$(dirname "$0")/../index.html"
