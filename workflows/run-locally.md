# Run locally

**Input:** this project folder. **Output:** the site at http://localhost:5180 (dev) or http://localhost:8800 (built).

1. Install the Python packages once: `pip install -r requirements.txt`
2. Install the web packages once: `npm --prefix web ci`
3. Start the API with live reload: `uvicorn app.main:app --reload --port 8800`
4. In a second terminal, start the site with live reload: `npm --prefix web run dev`
   It proxies `/api` to port 8800. Open http://localhost:5180.
5. To try the built site the way production serves it, run `npm --prefix web run build`,
   then open http://localhost:8800. The API serves `web/dist` when it exists.

No keys or accounts are needed. The site never calls an image or text provider.
