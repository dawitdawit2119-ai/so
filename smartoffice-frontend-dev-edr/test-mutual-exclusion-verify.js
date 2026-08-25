const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  const results = [];

  try {
    console.log('🌐 Navigating to http://localhost:5174...');
    await page.goto('http://localhost:5174', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);

    // Check if we need to log in
    console.log('⏳ Checking if login is required...');
    const loginButton = await page.$('[class*="login"]') || await page.$('button:has-text("Login")');

    if (loginButton) {
      console.log('ℹ️ Login form detected. Using test credentials if available...');
      // Try to find email and password inputs
      const emailInput = await page.$('input[type="email"]') || await page.$('input[name*="email"]');
      const passwordInput = await page.$('input[type="password"]');

      if (emailInput && passwordInput) {
        await emailInput.fill('test@example.com');
        await passwordInput.fill('test');
        const submitBtn = await page.$('button[type="submit"]');
        if (submitBtn) {
          await submitBtn.click();
          await page.waitForTimeout(3000);
        }
      }
    }

    // Look for navigation to user records or create record
    console.log('🔍 Looking for record creation route...');

    // Try multiple possible routes
    const possibleRoutes = [
      '/user-records/add',
      '/add-record',
      '/user-records',
    ];

    let foundForm = false;

    for (const route of possibleRoutes) {
      try {
        console.log(`Trying route: ${route}`);
        await page.goto(`http://localhost:5174${route}`, { waitUntil: 'networkidle', timeout: 5000 });
        await page.waitForTimeout(1000);

        const form = await page.$('form');
        if (form) {
          foundForm = true;
          console.log(`✅ Found form at ${route}`);
          break;
        }
      } catch (e) {
        // Route might not exist, continue
        continue;
      }
    }

    if (!foundForm) {
      console.log('❌ Could not find record form, checking dashboard...');
      await page.goto('http://localhost:5174/dashboard', { waitUntil: 'networkidle', timeout: 5000 });
      await page.waitForTimeout(2000);

      // Look for a button to create record
      const createBtn = await page.locator('button:has-text("Add"), button:has-text("Create"), [href*="add"]').first();
      if (createBtn) {
        await createBtn.click();
        await page.waitForTimeout(2000);
      }
    }

    // Wait for form to load
    await page.waitForTimeout(2000);

    // Look for the three fields
    console.log('🔍 Looking for form fields...');

    // Get all inputs and their labels to find our fields
    const labels = await page.locator('label').allTextContents();
    console.log('Available labels:', labels.slice(0, 10));

    // Try to find fields by label text or nearby input
    const toPositionsLabel = await page.locator('text=/To Department|To Position/i').first();
    const internalCCLabel = await page.locator('text=/Internal CC/i').first();
    const forYourReferenceLabel = await page.locator('text=/For Your Reference/i').first();

    const hasToPositions = await toPositionsLabel.isVisible().catch(() => false);
    const hasInternalCC = await internalCCLabel.isVisible().catch(() => false);
    const hasForYourReference = await forYourReferenceLabel.isVisible().catch(() => false);

    console.log(`ToPositions visible: ${hasToPositions}`);
    console.log(`InternalCC visible: ${hasInternalCC}`);
    console.log(`ForYourReference visible: ${hasForYourReference}`);

    if (!hasToPositions || !hasInternalCC) {
      console.log('⚠️ Not all fields visible on this form.');
      console.log('This form may not support the mutual exclusion test.');
      results.push('SKIPPED: Form does not have all three required fields (ToPositions, InternalCC, ForYourReference)');
    } else {
      // Find the MultiSelect components near these labels
      console.log('\n📋 Testing mutual exclusion...');

      // Get the button/trigger for ToPositions field
      const toPositionsContainer = await toPositionsLabel.locator('..').first();
      const toPositionsButton = await toPositionsContainer.$('[role="button"], .trigger, [class*="button"]');

      if (toPositionsButton) {
        console.log('1️⃣ Opening ToPositions field...');
        await toPositionsButton.click();
        await page.waitForTimeout(1000);

        // Get available options
        const options = await page.locator('[role="option"]').allTextContents();
        console.log(`Found ${options.length} options in ToPositions`);

        if (options.length > 0) {
          const firstOption = options[0].trim();
          console.log(`Selecting first option: "${firstOption}"`);

          // Click the first option
          await page.locator(`[role="option"]:has-text("${firstOption}")`).first().click();
          await page.waitForTimeout(1000);

          // Close the dropdown
          await page.keyboard.press('Escape');
          await page.waitForTimeout(500);

          // Now check InternalCC
          console.log('\n2️⃣ Opening InternalCC field...');
          const internalCCContainer = await internalCCLabel.locator('..').first();
          const internalCCButton = await internalCCContainer.$('[role="button"], .trigger, [class*="button"]');

          if (internalCCButton) {
            await internalCCButton.click();
            await page.waitForTimeout(1000);

            const internalCCOptions = await page.locator('[role="option"]').allTextContents();
            console.log(`Found ${internalCCOptions.length} options in InternalCC`);

            const selectedFoundInInternalCC = internalCCOptions.some(opt =>
              opt.trim().includes(firstOption)
            );

            if (selectedFoundInInternalCC) {
              results.push(`❌ FAIL: Selected ToPositions item "${firstOption}" still appears in InternalCC options!`);
              console.log(`❌ FAIL: Selected ToPositions item "${firstOption}" still appears in InternalCC options!`);
            } else {
              results.push(`✅ PASS: Selected ToPositions item "${firstOption}" is NOT in InternalCC options`);
              console.log(`✅ PASS: Selected ToPositions item "${firstOption}" is NOT in InternalCC options`);
            }

            // Close dropdown
            await page.keyboard.press('Escape');
            await page.waitForTimeout(500);

            // Check ForYourReference
            if (hasForYourReference) {
              console.log('\n3️⃣ Opening ForYourReference field...');
              const forYouRefContainer = await forYourReferenceLabel.locator('..').first();
              const forYouRefButton = await forYouRefContainer.$('[role="button"], .trigger, [class*="button"]');

              if (forYouRefButton) {
                await forYouRefButton.click();
                await page.waitForTimeout(1000);

                const forYouRefOptions = await page.locator('[role="option"]').allTextContents();
                console.log(`Found ${forYouRefOptions.length} options in ForYourReference`);

                const selectedFoundInForYouRef = forYouRefOptions.some(opt =>
                  opt.trim().includes(firstOption)
                );

                if (selectedFoundInForYouRef) {
                  results.push(`❌ FAIL: Selected ToPositions item "${firstOption}" still appears in ForYourReference options!`);
                  console.log(`❌ FAIL: Selected ToPositions item "${firstOption}" still appears in ForYourReference options!`);
                } else {
                  results.push(`✅ PASS: Selected ToPositions item "${firstOption}" is NOT in ForYourReference options`);
                  console.log(`✅ PASS: Selected ToPositions item "${firstOption}" is NOT in ForYourReference options`);
                }

                // Close dropdown
                await page.keyboard.press('Escape');
              }
            }
          }
        }
      }
    }

    console.log('\n═══════════════════════════════════════');
    console.log('📊 Test Results Summary:');
    console.log('═══════════════════════════════════════');
    results.forEach(result => console.log(result));
    console.log('═══════════════════════════════════════\n');

    console.log('✅ Test completed, keeping browser open for inspection...');
    await page.waitForTimeout(5000);

  } catch (error) {
    console.error('❌ Test error:', error);
    results.push(`❌ ERROR: ${error.message}`);
  } finally {
    await browser.close();
  }
})();
