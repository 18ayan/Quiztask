import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Game from "../components/Game";
import OverviewPanel from "./Overview";
import { getPlayerEmail, recordResult } from "../leaderboard";

const QUIZ_SECONDS = 30 * 60;

function Quiz() {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [showAnswers, setShowAnswers] = useState(false);
  const navigate = useNavigate();
  const [timeLeft, setTimeLeft] = useState(QUIZ_SECONDS);
  const startedAt = useRef(null);
  const finished = useRef(false);

  const finishQuiz = () => {
    if (finished.current) return;
    finished.current = true;
    const result = recordResult({
      email: getPlayerEmail(),
      score,
      total: questions.length,
      attempted: questions.filter((question) => question.attempted).length,
      timeMs: Math.min(Date.now() - startedAt.current, QUIZ_SECONDS * 1000),
    });
    navigate("/result", { replace: true, state: { result } });
  };

  useEffect(() => {
    // Results are ranked per player, so a quiz needs a player.
    if (!getPlayerEmail()) navigate("/", { replace: true });
  }, []);

  useEffect(() => {
    const timerId = setInterval(() => {
      setTimeLeft((timeLeft) => timeLeft - 1);
    }, 1000);

    return () => clearInterval(timerId); 
  }, []);

  useEffect(() => {
    if (timeLeft <= 0 && questions.length > 0) {
      finishQuiz();
    }
  }, [timeLeft]);

  useEffect(() => {
    loadQuestions();
  }, []);
const handleQuestionSelect = (index) => {
  setQuestions(
    questions.map((question, i) => {
      if (i === index) {
        console.log(question);
        return { ...question, visited: true }
      } else {
        return question;
      }
    })
  );
  console.log(questions);
  setCurrentIndex(index);
};


  const loadQuestions = async () => {
    try {
      const response = await axios.get("https://opentdb.com/api.php?amount=15");
      const data = response.data;
  
     setQuestions(data.results);
     const questions = data.results.map((question) => ({
       ...question,
       answers: [question.correct_answer, ...question.incorrect_answers].sort(
         () => Math.random() - 0.5
       ),
       visited: false,
       attempted: false,
     }));
     setQuestions(questions);
     startedAt.current = Date.now();
     console.log(questions);
    } catch (error) {
      console.log("Error loading questions:", error);
    }
  };

const handleAnswer = (answer) => {
  // Only the first answer to a question counts.
  if (questions[currentIndex].attempted) return;

  // Get the correct answer from the current question
  const correct_answer = questions[currentIndex].correct_answer;

  // Check if the answer is correct and update the score if necessary
  if (answer === correct_answer) {
    setScore(score + 1);
  }

  // Set the attempted property of the current question to true
  setQuestions(
    questions.map((question, i) => {
      if (i === currentIndex) {
        return { ...question, attempted: true };
      } else {
        return question;
      }
    })
  );
};
  const handleNextQuestion = () => {
    if (currentIndex >= questions.length - 1) {
      finishQuiz();
      return;
    }
    setShowAnswers(false);
    setCurrentIndex(currentIndex + 1);
     setQuestions(
       questions.map((question, i) => {
         if (i === currentIndex) {
           console.log(question);
           return { ...question, visited: true };
         } else {
           return question;
         }
       })
     );
   
    
  };

  return questions.length > 0 ? (
    <div className="h-screen bg-[#313131] w-full flex justify-center items-center">
        <div className="flex justify-between w-full h-full relative">
          <div className="absolute flex justify-center bottom-0 right-0  ">
            <div className="text-white flex flex-col  font-bold text-2xl p-20">
              <div className="text-lg">Time left</div>
              <div className="text-5xl">
                {Math.floor(timeLeft / 60)}:
                {timeLeft % 60 < 10 ? "0" : ""}
                {timeLeft % 60}
              </div>
            </div>
          </div>

          <OverviewPanel
            questions={questions}
            currentIndex={currentIndex}
            onQuestionSelect={handleQuestionSelect}
            // onQuestionAttempt={handleQuestionAttempt}
          />
          <Game
            data={questions[currentIndex]}
            showAnswers={questions[currentIndex].attempted}
            handleNextQuestion={handleNextQuestion}
            handleAnswer={handleAnswer}
            isLast={currentIndex === questions.length - 1}
          />
        </div>
    </div>
  ) : (
    <h2 className="text-2xl text-white font-bold">Loading...</h2>
  );
}

export default Quiz;
