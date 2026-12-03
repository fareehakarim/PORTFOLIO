# Fariha's Portfolio

The personal website of **Fariha Karim**: AI engineer, full-stack web developer and agentic AI researcher from Hunza, Gilgit-Baltistan, Pakistan.

## 🌐 Live website

**https://fariha-portfolio.pages.dev**

![Fariha outdoors in the mountains](client/public/fariha.jpg)

## What's on the site

- **About:** Fariha's path from web development to agentic AI
- **Education:** degrees and languages
- **Experience:** AI engineering, teaching, cybersecurity, research and web development
- **Skills:** web development, AI and automation, and collaboration
- **Projects:** Upwork work, plus research in climate AI and cybersecurity
- **Contact:** a form that sends messages straight to Fariha's email

The site also has an animated background, a 3D photo card and scroll animations.

### Research projects

| Project | Summary |
|---|---|
| Rainfall prediction | A CNN-LSTM model with attention, combined with XGBoost. It cut MAE by 20% and RMSE by 15%. |
| Precipitation downscaling | LSTM and FNN models that project rainfall for 2036–2065 to help forecast floods and droughts. |
| IoT intrusion detection | A review of 24 research papers on detecting attacks on smart devices. |

## Built with

| Part | Tools |
|---|---|
| Website | React, Vite, CSS |
| Contact form online | Cloudflare Pages Functions, worker-mailer |
| Contact form on your computer | Node.js, Express, Nodemailer |
| Hosting | Cloudflare Pages |

## Folders

```text
client/
  src/                        The website
    data.js                   Profile, jobs, skills and projects
    App.jsx                   Page sections
    Background.jsx            Animated background
    index.css                 Styles
  public/                     Photos
  functions/api/contact.js    Contact form used by the live site
server/
  index.js                    Contact form used on your computer
```

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.12 or newer.

**1. Download the project**

```bash
git clone https://github.com/fareehakarim/PORTFOLIO.git
cd PORTFOLIO
```

**2. Start the website**

```bash
cd client
npm install
npm run dev
```

Open the address shown in the terminal, usually http://localhost:5173.

**3. Start the contact form (optional)**

Create a file named `server/.env`:

```env
GMAIL_USER=your-address@gmail.com
GMAIL_APP_PASSWORD=your-gmail-app-password
CONTACT_TO=address-that-receives-messages@example.com
```

Git ignores this file. Never upload it or share the password.

Then open a second terminal in the project folder:

```bash
cd server
npm install
npm run dev
```

## Put changes online

From the `client` folder:

```bash
npm run build
npx wrangler pages deploy dist --project-name fariha-portfolio --branch main
```

You must be logged in to the Cloudflare account that owns the site (`npx wrangler login`). Pushing to GitHub does not update the live site.

`GMAIL_USER`, `GMAIL_APP_PASSWORD` and `CONTACT_TO` are stored as encrypted secrets in Cloudflare.

## Contact

- [LinkedIn](https://www.linkedin.com/in/fariha-karim019)
- [Upwork](https://www.upwork.com/freelancers/farihakarim019)
- [GitHub](https://github.com/fareehakarim)
- [Contact form](https://fariha-portfolio.pages.dev/#contact)
