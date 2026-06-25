import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  const routes = [
    '/dashboard',
    '/players',
    '/teams',
    '/venues',
    '/trends',
    '/leaderboards',
    '/compare-players',
    '/compare-teams',
    '/prediction'
  ];

  for (const route of routes) {
    const errors = [];
    
    const consoleHandler = msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    };
    
    const pageErrorHandler = error => {
      errors.push(error.message);
    };

    page.on('console', consoleHandler);
    page.on('pageerror', pageErrorHandler);

    try {
      console.log(`\nNavigating to http://localhost:5173${route}`);
      await page.goto(`http://localhost:5173${route}`, { waitUntil: 'networkidle0', timeout: 10000 });
      
      const html = await page.content();
      
      if (html.includes('Something went wrong')) {
        console.log(`ERROR: ErrorBoundary triggered on ${route}!`);
      } else {
        console.log(`SUCCESS: ${route} rendered correctly.`);
      }
      
    } catch (err) {
      console.error(`Failed to load ${route}:`, err.message);
    }

    if (errors.length > 0) {
      console.log(`--- ERRORS ON ${route} ---`);
      errors.forEach(e => console.log(e));
    }

    page.off('console', consoleHandler);
    page.off('pageerror', pageErrorHandler);
  }
  
  await browser.close();
})();
