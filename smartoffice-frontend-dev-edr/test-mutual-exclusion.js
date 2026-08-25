const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  try {
    // Navigate to app
    console.log('🌐 Navigating to http://localhost:5175...');
    await page.goto('http://localhost:5175', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);

    // Wait for page to load and check if we need to login
    console.log('⏳ Waiting for app to load...');

    // Try to find and click on "Create Record" or similar button
    // Look for navigation to record creation
    let createButton = await page.$('[href*="create"]') || await page.$('button:has-text("Create")');

    if (!createButton) {
      console.log('❌ Could not find create button, checking page content...');
      const bodyText = await page.textContent('body');
      console.log('Page contains:', bodyText.substring(0, 200));
    } else {
      console.log('✅ Found create button, clicking...');
      await createButton.click();
      await page.waitForTimeout(2000);
    }

    // Look for the record form
    console.log('🔍 Looking for form fields...');
    const toPositionsField = await page.$('[name="toPositions"]');
    const internalCCField = await page.$('[name="internalCC"]');
    const forYourReferenceField = await page.$('[name="forYourReference"]');

    if (toPositionsField && internalCCField && forYourReferenceField) {
      console.log('✅ Found all three fields!');

      // Click on toPositions to open dropdown
      console.log('\n📋 Testing mutual exclusion...');
      console.log('1️⃣ Clicking ToPosition field...');
      await toPositionsField.click();
      await page.waitForTimeout(1000);

      // Get first available option
      const toPositionOptions = await page.$$('[role="option"]');
      console.log(`Found ${toPositionOptions.length} options in ToPosition`);

      if (toPositionOptions.length > 0) {
        const firstOptionText = await toPositionOptions[0].textContent();
        console.log(`Selecting first option: "${firstOptionText}"`);
        await toPositionOptions[0].click();
        await page.waitForTimeout(1000);

        // Now click on internalCC and verify the selected item is not in options
        console.log('\n2️⃣ Clicking InternalCC field...');
        await internalCCField.click();
        await page.waitForTimeout(1000);

        const internalCCOptions = await page.$$('[role="option"]');
        console.log(`Found ${internalCCOptions.length} options in InternalCC`);

        let selectedItemFoundInInternalCC = false;
        for (const option of internalCCOptions) {
          const text = await option.textContent();
          if (text.includes(firstOptionText.trim())) {
            selectedItemFoundInInternalCC = true;
            break;
          }
        }

        if (selectedItemFoundInInternalCC) {
          console.log(`❌ FAIL: Selected ToPosition item "${firstOptionText}" still appears in InternalCC options!`);
        } else {
          console.log(`✅ PASS: Selected ToPosition item "${firstOptionText}" is NOT in InternalCC options`);
        }

        // Close dropdown by pressing Escape
        await page.press('[role="option"]', 'Escape');
        await page.waitForTimeout(500);

        // Now test ForYourReference
        console.log('\n3️⃣ Clicking ForYourReference field...');
        await forYourReferenceField.click();
        await page.waitForTimeout(1000);

        const forYouRefOptions = await page.$$('[role="option"]');
        console.log(`Found ${forYouRefOptions.length} options in ForYourReference`);

        let selectedItemFoundInForYouRef = false;
        for (const option of forYouRefOptions) {
          const text = await option.textContent();
          if (text.includes(firstOptionText.trim())) {
            selectedItemFoundInForYouRef = true;
            break;
          }
        }

        if (selectedItemFoundInForYouRef) {
          console.log(`❌ FAIL: Selected ToPosition item "${firstOptionText}" still appears in ForYourReference options!`);
        } else {
          console.log(`✅ PASS: Selected ToPosition item "${firstOptionText}" is NOT in ForYourReference options`);
        }
      }
    } else {
      console.log('❌ Could not find all form fields');
      console.log('toPositionsField:', !!toPositionsField);
      console.log('internalCCField:', !!internalCCField);
      console.log('forYourReferenceField:', !!forYourReferenceField);
    }

    console.log('\n✅ Test completed, keeping browser open for inspection...');
    await page.waitForTimeout(5000);

  } catch (error) {
    console.error('❌ Test error:', error);
  } finally {
    await browser.close();
  }
})();
