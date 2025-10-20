# 🌤️ 지역 기반 날씨 정보 웹서비스 기능 명세서

**작성자:** 웹 기획자
**기술 스택:** shadcn/ui, Tailwind CSS, OpenWeatherMap API

---

## 1️⃣ 프로젝트 개요

**목적:**
사용자가 지역(도시명 또는 현재 위치)을 선택하면, 해당 지역의 실시간 날씨 정보를 제공하는 모던한 UI 기반 웹서비스를 개발한다.

**핵심 가치:**

* 직관적이고 깔끔한 UI
* 빠른 지역 검색
* 실시간 날씨 데이터 제공

---

## 2️⃣ 기술 스택 및 구성요소

| 구분    | 기술/라이브러리                          | 용도             |
| ----- | --------------------------------- | -------------- |
| UI    | **shadcn/ui**                     | 반응형 컴포넌트 구성    |
| 스타일   | **Tailwind CSS**                  | 스타일링 및 레이아웃    |
| API   | **OpenWeatherMap API**            | 날씨 데이터 제공      |
| 상태관리  | React Hooks (useState, useEffect) | 데이터 상태 관리      |
| 아이콘   | lucide-react                      | 날씨 및 UI 아이콘 사용 |

---

## 3️⃣ 주요 기능 명세

### ✅ (1) 지역 선택 기능

* **검색 입력창 제공:**

  * 사용자가 도시명(예: Seoul, Busan 등)을 입력하면 자동완성 목록 표시
  * shadcn의 `Input` + `Command` 컴포넌트 활용

* **현재 위치 기반 탐색:**

  * `현재 위치로 찾기` 버튼 클릭 시 `navigator.geolocation.getCurrentPosition()` 사용
  * 위도, 경도를 통해 해당 지역 날씨 정보 자동 조회

---

### ✅ (2) 날씨 데이터 조회

* **API 요청:**

  * OpenWeatherMap API (`/data/2.5/weather`) 사용
  * 요청 파라미터: `q`(도시명) 또는 `lat`, `lon`
  * 반환 데이터: 온도, 날씨 상태, 습도, 풍속, 지역명, 아이콘 코드

* **데이터 가공:**

  * 온도 단위: 섭씨(°C) 변환
  * 날씨 코드 → 아이콘 매핑

---

### ✅ (3) 날씨 정보 표시

* **기본 UI 구성:**

  * 도시명 / 국가 코드
  * 날씨 아이콘 + 설명 (예: ☀️ 맑음, 🌧️ 비 등)
  * 현재 온도, 체감 온도, 습도, 풍속
  * 업데이트 시각 표시

* **UI 구성 요소 예시:**

  ```tsx
  <Card>
    <CardHeader>
      <CardTitle>Seoul</CardTitle>
      <CardDescription>Updated: 2025-10-19 16:30</CardDescription>
    </CardHeader>
    <CardContent>
      <div className="flex items-center gap-4">
        <SunIcon className="w-10 h-10" />
        <div>
          <p className="text-4xl font-semibold">23°C</p>
          <p className="text-sm text-muted-foreground">맑음 / 체감 21°C</p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-3 text-center text-sm">
        <div>습도 58%</div>
        <div>풍속 3.2 m/s</div>
        <div>위치: 서울</div>
      </div>
    </CardContent>
  </Card>
  ```

---

### ✅ (4) 반응형 UI 및 다크모드 지원

* **Tailwind**의 `dark:` 프리픽스 활용
* 모바일/데스크톱 레이아웃 자동 대응
* shadcn `ThemeToggle` 컴포넌트로 라이트/다크 모드 전환

---

### ✅ (5) 예외 처리

* **API 오류 처리:**

  * 지역명이 잘못된 경우 → “해당 지역을 찾을 수 없습니다.” 알림 표시
* **위치 권한 거부:**

  * “현재 위치 접근이 거부되었습니다. 직접 입력해주세요.”

---

## 4️⃣ 페이지 구조

| 구분     | 컴포넌트                           | 설명              |
| ------ | ------------------------------ | --------------- |
| Header | `Navbar`                       | 서비스명, 테마 토글 버튼  |
| Main   | `WeatherSearch`, `WeatherCard` | 검색 및 날씨 표시 UI   |
| Footer | `Footer`                       | API 출처 및 저작권 정보 |

---

## 5️⃣ 예시 페이지 플로우

1. 사용자가 접속 → 기본 안내 메시지 ("지역을 입력하거나 현재 위치를 사용하세요.")
2. 입력창에서 도시 검색
3. 날씨 API 호출 → 결과 표시
4. 사용자가 다른 지역을 검색하면 데이터 갱신

---

## 6️⃣ 개발 시 참고 사항

* API 키는 .env 환경변수로 관리 (`VITE_WEATHER_API_KEY`)
* 로딩 중 상태 표시 (Spinner 컴포넌트 사용)
* UX 개선을 위한 애니메이션: Framer Motion 사용

---

## 7️⃣ 개발 구현 단계

### **1단계: 개발 환경 설정** 🔧

- **shadcn/ui 설치 및 설정**
  - 필요한 컴포넌트들 설치 (Card, Input, Button, Command 등)
  - lucide-react 아이콘 라이브러리 설치
- **환경 변수 설정**
  - `.env.local` 파일 생성
  - OpenWeatherMap API 키 설정

### **2단계: 기본 레이아웃 구성** 🏗️

- **네비게이션 바** 구현
  - 서비스명 표시
  - 다크모드 토글 버튼
- **메인 레이아웃** 구성
  - Header, Main, Footer 구조

### **3단계: 핵심 기능 구현** ⚡

- **타입 정의 및 API 유틸리티**
  - OpenWeatherMap API 응답 타입 정의
  - API 호출 함수 구현
- **지역 검색 기능**
  - 자동완성 검색 입력창
  - 도시명 검색 API 연동
- **현재 위치 기능**
  - Geolocation API 활용
  - 위도/경도 기반 날씨 조회

### **4단계: UI 컴포넌트 구현** 🎨

- **날씨 카드 컴포넌트**
  - 도시명, 온도, 날씨 상태 표시
  - 습도, 풍속, 체감온도 정보
  - 날씨 아이콘 매핑
- **로딩 및 에러 상태**
  - 스피너 컴포넌트
  - 에러 메시지 표시

### **5단계: 고급 기능** ✨

- **다크모드 완전 구현**
  - ThemeProvider 설정
  - 테마 토글 기능
- **반응형 디자인**
  - 모바일/데스크톱 최적화
  - Tailwind 반응형 클래스 적용

### **6단계: 최적화 및 마무리** 🎯

- **성능 최적화**
  - API 호출 최적화
  - 불필요한 리렌더링 방지
- **UX 개선**
  - 애니메이션 효과
  - 사용자 피드백 개선

---

## ✅ 요약

> **핵심 목표:**
> "지역 선택 기반 실시간 날씨 정보 제공 웹앱"
> **핵심 키워드:**
> React + Tailwind + shadcn/ui + OpenWeatherMap + Geolocation

---# weather_app
