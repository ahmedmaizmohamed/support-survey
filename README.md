# Support Functions Survey

A guided stakeholder satisfaction survey for Ooredoo Maldives support functions, in the DS Team house style. The page is hosted free on GitHub Pages, and answers are saved to a Google Sheet through a small Google Apps Script.

- `index.html`: the survey page. Everything is in this one file.
- `apps-script/Code.gs`: the script that receives answers and writes them to the Sheet.

## Setup (about 30 minutes)

### 1. Create the Google Sheet and script

1. In Google Drive, create a new Google Sheet. Name it **Support Functions Survey – Responses**.
2. In the Sheet, open **Extensions → Apps Script**.
3. Delete what's in `Code.gs`, then paste in everything from `apps-script/Code.gs` in this repo. Save.
4. In the function dropdown at the top, pick **setup** and click **Run**. Google asks you to approve access to the Sheet. Approve it. A **Responses** tab with column headers appears in the Sheet.

### 2. Publish the script as a web app

1. In Apps Script, click **Deploy → New deployment**.
2. Click the gear next to "Select type" and pick **Web app**.
3. Set **Execute as: Me** and **Who has access: Anyone**. "Anyone" is needed so people can send answers without a Google login.
4. Click **Deploy** and copy the **Web app URL** (it ends in `/exec`).
5. Optional check: open that URL in a browser. You should see `"Survey is ready to receive answers."`

### 3. Connect the page

1. Open `index.html` and find this line near the top of the script:
   `const SCRIPT_URL="";`
2. Paste your web app URL between the quotes, then save.

### 4. Put it on GitHub Pages

1. On GitHub, create a new repository, for example `support-survey`. It must be **public** for free GitHub Pages.
2. Upload `index.html` and the `apps-script` folder. Use **Add file → Upload files**, drag them in, then **Commit changes**.
3. Go to **Settings → Pages**. Under "Build and deployment", set Source to **Deploy from a branch**, branch **main**, folder **/ (root)**, and click Save.
4. After a minute or two, the page shows your link: `https://<your-username>.github.io/support-survey/`.

### 5. Test, then send

1. Open the link and fill in the survey yourself. Check that rows appear in the Responses tab.
2. Delete your test rows.
3. Send the link by email or Teams.

## Running the survey

- **Close the survey:** in Apps Script, change `SURVEY_OPEN = true` to `false`, save, then **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**. The web app URL stays the same.
- **After any change to Code.gs**, deploy a new version the same way, or the change won't take effect.
- **Updating answers:** people can choose "Update my answers" on the same device. Their earlier rows are replaced, not duplicated.
- **Anonymous:** the page doesn't ask for names and the script doesn't record who sent what. Anyone with the link can answer, and someone could answer twice from different devices.

## Reading the results

One row per person per team. Rows from one person's submission share the same **SubmissionId**.

| Column | Holds |
| --- | --- |
| Timestamp | When it was sent |
| SubmissionId | Groups one person's rows |
| Team, Unit | The team rated and its unit |
| Frequency | How often they work with the teams they picked |
| TeamsSelected | All teams this person picked |
| Q01–Q12 | 5 = Strongly agree … 1 = Strongly disagree; blank = Not sure / doesn't apply |
| WellDone, Improve | Their comments |

Question key: Q01 timely responses · Q02 accurate, reliable guidance · Q03 professional, customer-focused · Q04 approachable · Q05 adds value to decisions · Q06 efficient processes and approvals · Q07 meets required timelines · Q08 understands my department · Q09 considers cross-functional impact · Q10 acts in the organisation's interest · Q11 overall satisfaction · Q12 valued business partner.

When averaging, leave out blanks: a blank means N/A, not zero. For Power BI, use **File → Download → .xlsx** from the Sheet, or connect with the Google Sheets connector.

## Good to know

- Answers sit in a Google account, outside Ooredoo's Microsoft 365. Check that this is acceptable for staff feedback, and use a work-approved Google account if you have one.
- Because the repo is public, anyone can see the survey questions, but not the answers. The answers are only in your Sheet.
- The web app URL is visible in the page, so in theory anyone could send data to it. The script only accepts answers in the survey's exact format (known teams, ratings 1–5, short comments) and writes nothing else.
