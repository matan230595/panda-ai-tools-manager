# Panda AI Tools Manager

מערכת RTL לניהול מרכזי של כלי AI, מנויים, משימות, תזכורות, למידה, דוחות ואינטגרציות Google.

## קישורים

- Production: https://ai-tools-manager.base44.app
- Repository: https://github.com/matan230595/panda-ai-tools-manager
- Platform: Base44
- Frontend: React + Vite + Tailwind CSS
- Backend: Base44 entities, functions, workflows and authentication

## יכולות מרכזיות

- קטלוג כלי AI, חיפוש, סינון והשוואה
- ניהול מנויים, תקציב, ROI וסטטיסטיקות שימוש
- משימות, תזכורות, לוח שנה ותוכניות למידה
- Google Calendar, Drive, Sheets ו-Tasks
- סוכן AI בשם `tool_advisor`
- קישורי שיתוף מאומתים עם הרשאות צפייה או עריכה
- גיבוי ושחזור ללא שדות סודיים
- ממשק RTL רספונסיבי ו-PWA

## אבטחה

- כל ישויות המשתמש מוגנות ב-RLS לפי `created_by_id`, כולל יצירה.
- כל פונקציות השרת דורשות משתמש מאומת.
- אין שדות סיסמה או API key בסכמות הנתונים.
- קישורי שיתוף נקראים ומתעדכנים רק דרך פונקציות שרת מאומתות.
- בדיקת בריאות כלים חוסמת כתובות פנימיות ויעדי SSRF.
- מפתחות שירות מנוהלים דרך Base44 Secrets או OAuth Connectors בלבד.

## פיתוח ובדיקות

```bash
npm run dev
npm run build
npm run lint
npm run typecheck
```

לפני מיזוג ל-`main` יש להריץ את כל שלוש בדיקות האיכות, לבדוק את תצוגת הענף וליצור checkpoint. אין לפרסם לייצור ללא אישור מפורש.

## מבנה

- `src/pages` — מסכים
- `src/components` — רכיבי ממשק
- `base44/entities` — סכמות ו-RLS
- `base44/functions` — פונקציות שרת
- `base44/workflows` — תהליכים מתוזמנים
- `base44/agents` — סוכני AI
- `base44/connectors` — חיבורי OAuth
