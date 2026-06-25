import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push(msg.text());
    }
  });
  
  page.on('pageerror', error => {
    errors.push(error.message);
  });

  page.on('requestfailed', request => {
    errors.push(`Request failed: ${request.url()} - ${request.failure()?.errorText}`);
  });

  try {
    console.log('Navigating to http://localhost:5173');
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
    console.log('Page loaded. Checking for errors...');
    
    // Check if the page is blank by getting the HTML content
    const html = await page.content();
    console.log(`HTML Length: ${html.length}`);
    
    if (html.includes('Something went wrong')) {
      console.log('ERROR: ErrorBoundary was triggered!');
    } else {
      console.log('No ErrorBoundary triggered.');
    }
    
  } catch (err) {
    console.error('Failed to load page:', err);
  }

  console.log('--- CONSOLE ERRORS ---');
  errors.forEach(e => console.log(e));
  
  await browser.close();
})();
