# Anuamti DPI

A responsive React implementation of the frontend assignment. It uses mock locker resources and consent metadata, with workflow state saved in browser local storage.

## Run locally

Use Node.js 20.19+ (20.x) or 22.12+.

```sh
npm install
npm run dev
```

Use `npm run build` for a production build and `npm run preview` to preview it.

## Try the workflow

1. In **Host view**, choose one resource for each obligation and select **Submit**.
2. Switch to **Guest view** and select **View** on the consent artefact. Review the terms and mock data token, choose **Approve** or **Reject**, and select **Save**.
3. Switch back to **Host view** to save the Host's independent decision.
4. Select **Revoke connection** and confirm. Resource selection, submission, and consent review are disabled for both roles.

To repeat the demo, clear the site's local storage or open it in a fresh private window.

## Walkthrough

[Watch the screen recording](demo/consent-workflow.webm).

## Expo bonus

The mobile project implements the consent artefact review screen with mock terms and an approve or reject decision.

```sh
cd mobile
npm install
npm start
```
