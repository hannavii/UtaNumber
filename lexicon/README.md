# 국립국어원 한국어기초사전

[국립국어원 한국어기초사전](https://krdict.korean.go.kr/) 제공, 2019년 XML [원본 미러 및 이용 조건](https://github.com/spellcheck-ko/korean-dict-nikl-krdict/tree/e7249562dca526461a347eb2cc5a2e67a17c4488).
UtaNumber가 한글 표제어와 일본어 대역어·읽기만 추출하고 공백, 중복, 복수 뜻을 정리한 변경본 ja.json도 [CC BY-SA 2.0 대한민국](https://creativecommons.org/licenses/by-sa/2.0/kr/)으로 제공합니다. 발음 파일과 예문은 포함하지 않습니다.
저장소 루트에서 Python 3으로 `python3 scripts/lexicon.py XML디렉터리`를 실행해 재생성합니다.

prefix.json은 위와 같은 원본과 CC BY-SA 2.0 KR 조건으로 추출한 한자 접두사다. ipa.json과 long.json은 별도 자료로, kuromoji 0.1.2에 포함된 MeCab IPADIC에서 읽기와 장음 표기를 추출했다. 여러 읽기 중 낮은 비용의 항목을 선택해 고유명사나 문맥에 따라 오독할 수 있다. `npm ci` 후 `node scripts/readings.mjs`로 재생성한다. [IPADIC 저작권 및 이용 조건](IPADIC-NOTICE.md)을 변경본 배포에 포함한다.

other.json은 같은 IPADIC에서 추출한 복수 독음 표시용 자료다. 정렬 시 대표 독음을 사용하고, 원제 전체와 일치하는 표제어의 추가 독음은 화면에 함께 표시한다.

stems.json은 IPADIC 동사 활용형 중 한자와 오쿠리가나가 함께 쓰이는 표기와 독음 35,118개를, continuative.json은 기본형에 대응하는 연용형 표기 14,051개를 담는다. 위와 같은 IPADIC 조건을 적용한다. 두 파일도 scripts/readings.mjs에서 생성한다. 식별 과정에서 사용한 복수 표기와 활용형은 문맥에 따라 다르게 읽힐 수 있다.

loans.json은 동일한 국립국어원 한국어기초사전 2019년 XML에서 뽑은 원어 철자·한글 표제어·가타카나 대역의 변경본이다. [CC BY-SA 2.0 KR](https://creativecommons.org/licenses/by-sa/2.0/kr/)로 제공한다. `python3 scripts/loanwords.py XML디렉터리`로 773개 행을 재생성한다. 원어의 소문자 라틴 문자 표기는 영어 이외의 언어도 포함하며 일본어 대역이 원어 발음과 다를 수 있다. 음성, 예문, 곡 데이터는 포함하지 않는다.
