package com.quiz;

import java.time.Duration;
import java.util.List;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.MethodOrderer;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestMethodOrder;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.Select;
import org.openqa.selenium.support.ui.WebDriverWait;

import io.github.bonigarcia.wdm.WebDriverManager;

@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
public class QuizAppTest {

    private static WebDriver driver;
    private static WebDriverWait wait;

    // 👉 CHANGE THIS URL TO YOUR LIVE SERVER URL
    // Example: "http://127.0.0.1:5500/index.html"
private static final String QUIZ_URL = "http://127.0.0.1:5501/index.html";

    @BeforeAll
    public static void setUpClass() {
        WebDriverManager.chromedriver().setup();
        driver = new ChromeDriver();
        driver.manage().window().maximize();
        wait = new WebDriverWait(driver, Duration.ofSeconds(10));
    }

    @AfterAll
    public static void tearDownClass() {
        if (driver != null) {
            driver.quit();
        }
    }

    // ------------------ Test 1 ------------------
    @Test
    @Order(1)
    @DisplayName("Verify Landing Page Loads Successfully")
    public void testLandingPage() {
        driver.get(QUIZ_URL);

        String currentUrl = driver.getCurrentUrl();
        String title = driver.getTitle();

        System.out.println("Current URL : " + currentUrl);
        System.out.println("Page Title  : " + title);

        Assertions.assertTrue(currentUrl.contains("index.html"));
        Assertions.assertTrue(title.toLowerCase().contains("quiz"));
    }

    // ------------------ Test 2 ------------------
    @Test
    @Order(2)
    @DisplayName("Complete Quiz Flow With Auto Answering")
    public void testQuizFlow() {

        driver.get(QUIZ_URL);

        // Select category: JavaScript
        Select categorySelect = new Select(driver.findElement(By.id("categorySelect")));
        categorySelect.selectByValue("javascript");

        // Select difficulty: Easy
        Select difficultySelect = new Select(driver.findElement(By.id("difficultySelect")));
        difficultySelect.selectByValue("easy");

        // Input number of questions
        WebElement countInput = driver.findElement(By.id("questionCountInput"));
        countInput.clear();
        countInput.sendKeys("3"); // Change if needed

        // Start quiz
        WebElement startBtn = driver.findElement(By.id("startQuizBtn"));
        startBtn.click();

        // Wait for question to load
        WebElement questionText = wait.until(
                ExpectedConditions.visibilityOfElementLocated(By.id("questionText"))
        );

        System.out.println("Q1 Loaded → " + questionText.getText());

        // ---- Loop for 3 questions ----
        for (int i = 0; i < 3; i++) {

            List<WebElement> options = wait.until(
                    ExpectedConditions.visibilityOfAllElementsLocatedBy(
                            By.cssSelector("#optionsContainer button")
                    )
            );

            // Click first option
            if (!options.isEmpty()) {
                options.get(0).click();
            }

            if (i < 2) {
                driver.findElement(By.id("nextQuestionBtn")).click();
            }
        }

        // Submit quiz
        WebElement submitBtn = driver.findElement(By.id("submitQuizBtn"));
        submitBtn.click();

        // Wait for result
        wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("resultSection")));

        String total = driver.findElement(By.id("summaryTotal")).getText();
        String correct = driver.findElement(By.id("summaryCorrect")).getText();
        String incorrect = driver.findElement(By.id("summaryIncorrect")).getText();
        String score = driver.findElement(By.id("summaryScore")).getText();

        System.out.println("Total Questions: " + total);
        System.out.println("Correct        : " + correct);
        System.out.println("Incorrect      : " + incorrect);
        System.out.println("Score (%)      : " + score);

        Assertions.assertEquals("3", total);
    }
}
