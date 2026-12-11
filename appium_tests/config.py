"""Appium configuration and UiAutomator2 helpers for Alumni Management Android App."""

from appium import webdriver
from appium.options.android import UiAutomator2Options
from appium.webdriver.common.appiumby import AppiumBy
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

APP_PACKAGE = "com.simats.aluminimanagement"
MAIN_ACTIVITY = ".MainActivity"
APPIUM_SERVER_URL = "http://127.0.0.1:4723"
BACKEND_BASE_URL = "http://10.0.2.2:8000/"


def create_driver(app_path: str = "", no_reset: bool = True):
    """Create an Appium Android UiAutomator2 WebDriver session."""
    options = UiAutomator2Options()
    options.platform_name = "Android"
    options.automation_name = "UiAutomator2"
    options.device_name = "Android Emulator"
    options.app_package = APP_PACKAGE
    options.app_activity = MAIN_ACTIVITY
    options.no_reset = no_reset
    options.auto_grant_permissions = True
    options.app_wait_activity = "*"
    options.uiautomator2_server_launch_timeout = 60000
    options.new_command_timeout = 120
    if app_path:
        options.app = app_path
    return webdriver.Remote(APPIUM_SERVER_URL, options=options)


def wait_id(driver, res_id: str, timeout: int = 20):
    full_id = res_id if ":" in res_id else f"{APP_PACKAGE}:id/{res_id}"
    return WebDriverWait(driver, timeout).until(
        EC.presence_of_element_located((AppiumBy.ID, full_id))
    )


def tap_id(driver, res_id: str, timeout: int = 20):
    full_id = res_id if ":" in res_id else f"{APP_PACKAGE}:id/{res_id}"
    try:
        el = wait_id(driver, res_id, timeout=8)
    except Exception:
        el = driver.find_element(
            AppiumBy.ANDROID_UIAUTOMATOR,
            f'new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().resourceId("{full_id}"))',
        )
    el.click()
    return el


def hide_kb(driver):
    try:
        driver.hide_keyboard()
    except Exception:
        pass


def type_id(driver, res_id: str, text: str, clear_first: bool = True, timeout: int = 12):
    el = wait_id(driver, res_id, timeout)
    if clear_first:
        el.clear()
    el.send_keys(text)
    return el


def assert_text_id(driver, res_id: str, expected_substr: str, timeout: int = 12):
    el = wait_id(driver, res_id, timeout)
    actual = el.text or ""
    assert expected_substr.lower() in actual.lower(), (
        f"Expected '{expected_substr}' in #{res_id}, got '{actual}'"
    )
    return actual
