# Airbnb Listings

Loads the first 50 SF listings from a JSON file using `fetch` and renders them as Bootstrap cards. This assignemtn is built on with reference to the class demo.

**Live demo:** https://aleenakaratra.github.io/airbnb-listings-demo/

class repo this is based on: https://github.com/john-guerra/Airbnb_Listings_demo_page/tree/2025

## What's on each card

- Name
- Description
- Price
- Thumbnail image
- Host name + photo
- First 3 amenities (rest in the modal)

## What I added

The class demo only really shows name and price, so I extended `getListingCode()` to include the rest of the required fields, and added a few things:

- Search input from the starter is now actually wired up (filters by name as you type)
- Favorites — click the heart on a card to save it, stored in localStorage so they stick around after refresh. Toggle button to show only favorites
- Click any card to open a modal with the full amenities list and host bio
- Superhost badge in the corner of cards where `host_is_superhost === "t"`

## Running locally

Needs to be served over http. USe the Live Server extension in VS Code : right click `index.html` and pick "Open with Live Server".

## Deploying to GitHub Pages

```
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/airbnb-listings-demo.git
git push -u origin main
```

Then Settings > Pages > deploy from main / root.

## Files

```
index.html
css/main.css
js/main.js
airbnb_sf_listings_500.json
```

The data file is the one from `airbnb_listings2.zip` on Canvas.
