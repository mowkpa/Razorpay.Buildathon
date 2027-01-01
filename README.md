# RecoverAI

The dashboard starts with 300 simulated transactions. Follow one failure through the recovery pipeline and inspect its audit trail. The amounts and recovery rates describe the simulation.

[Live simulator](https://recoverai-mowkpa.vercel.app/) · [Local setup](#local-setup) · [Tests](#tests)

Next.js · TypeScript · FastAPI · SQLAlchemy

![RecoverAI dashboard with simulated payment failures and recovery actions](docs/recoverai.png)

## Architecture

```mermaid
flowchart LR
  A[Next.js dashboard] --> B[Browser simulation]
  B --> C[Policy checks and review queue]
  D[Webhook] --> E[FastAPI signature check]
  E --> F[Recovery services]
  F --> G[(SQLAlchemy database)]
```

## Key decisions

- **Two execution paths.** The dashboard can explore synthetic failures locally. The Python API has its own state machine, policies and persistence. A dashboard result alone does not demonstrate a settled payment.
- **Webhook handling.** The API checks the signature against the raw request bytes before processing the event. Event IDs help identify retries. See [the handler](backend/app/routes/webhooks.py) and [replay tests](backend/tests/test_webhook.py).
- **Policy limits.** The backend defaults distinguish the autonomous amount limit from the single-attempt limit. See [policy service](backend/app/services/policy_service.py).

## Local setup

Use Node.js 22 and Python 3.11. From the repository root, create and activate a Python virtual environment. In the first terminal run

~~~sh
cd backend
python -m pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8000
~~~

SQLite is the default. For webhook testing, set a fresh local `RAZORPAY_WEBHOOK_SECRET` in `backend/.env` before starting the API. Set the same variable in the Next.js server environment if using its webhook route. Both handlers reject requests when the secret is missing. Use the FastAPI handler for database-backed replay detection. Keep this demo local and use test credentials only.

In a second terminal at the repository root run

~~~sh
npm install
npm run dev
~~~

Open [the dashboard](http://localhost:3000) and [API docs](http://127.0.0.1:8000/docs). The UI defaults to the local API through `NEXT_PUBLIC_API_URL`.

## Tests

From `backend`, set `DATABASE_URL` to a disposable SQLite database such as `sqlite:///./test.db` and run `python -m pytest -q`. The suite exercises invalid transitions, blocked payments, timeouts, audit events and webhook replay.
