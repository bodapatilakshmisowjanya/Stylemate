# Frontend React Fix

If the browser console shows:

```text
ReferenceError: React is not defined
```

the fix is already applied in this version. The affected JSX files now import React explicitly:

```jsx
import React from "react";
```

Run fresh:

```bash
cd frontend
rmdir /s /q node_modules
del package-lock.json
npm install
npm run dev
```

Then open:

```text
http://localhost:5173
```
