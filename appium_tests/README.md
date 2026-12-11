# Appium E2E Test Suite (`com.simats.aluminimanagement`)

This folder contains the standalone Appium Android End-to-End test suite (100 test cases) targeting the Android app in `/Users/harshavardhan/Downloads/Alumni_Project_Frontend` connected to the localhost PHP + MySQL backend (`http://10.0.2.2:8000/`).

## Files
- `config.py`: UiAutomator2 capabilities and resource-ID wait/tap/type helpers.
- `test_cases_100.py`: Catalog of all 100 Android E2E test cases mapped to real Activities, XML view IDs, and backend PHP endpoints.
- `run_appium_suite.py`: Executes all 100 test cases against a live Appium server (`http://127.0.0.1:4723`) and writes `appium_results.json`.

## How to Run (Once Android Studio + Appium Are Installed)
1. Start the backend server:
   `php -S 0.0.0.0:8000 -t /Users/harshavardhan/Downloads/Alumni_Project_Backend /Users/harshavardhan/Downloads/Alumni_Project_Backend/router.php`
2. Start an Android Emulator (`emulator -avd <name>`) and install the debug APK (`./gradlew installDebug`).
3. Start Appium server (`appium`).
4. Run:
   `/Users/harshavardhan/Downloads/Alumni_Project_Frontend/testing_venv/bin/python3 /Users/harshavardhan/Downloads/Alumni_Project_Frontend/appium_tests/run_appium_suite.py`
