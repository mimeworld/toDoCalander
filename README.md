# Monthly Planner

Spring Boot MVC와 MySQL로 구성된 월간 일정 관리 앱입니다.

## 실행

1. MySQL에서 [`schema.sql`](schema.sql)을 실행합니다.
2. 환경 변수 `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`를 필요에 맞게 설정합니다.
3. Java 21 이상과 Maven을 설치한 뒤 아래를 실행합니다.

```bash
mvn spring-boot:run
```

기본 주소는 `http://localhost:8080`입니다. 포트는 `PORT` 환경 변수로 변경할 수 있습니다.
