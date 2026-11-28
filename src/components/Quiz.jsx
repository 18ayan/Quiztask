import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Game from "../components/Game";
import OverviewPanel from "./Overview";
import { getPlayerEmail, recordResult } from "../leaderboard";
import { ANY_CATEGORY, getCategory, questionsUrl } from "../categories";

const QUIZ_SECONDS = 30 * 60;

function Quiz() {
  const [questions, setQuestions] = useState([]);
  const [category] = useState(getCategory);
  const [loadError, setLoadError] = useState(false);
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
      category: category.label,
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
    setLoadError(false);
    try {
      const response = await axios.get(questionsUrl(category));
      const data = response.data;
      if (!data.results || data.results.length === 0) {
        throw new Error("No questions returned");
      }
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
      setLoadError(true);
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
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-5 bg-[#313131] p-6 text-center text-white">
      {loadError ? (
        <>
          <h2 className="text-2xl font-bold">We couldn't load your questions</h2>
          <p className="max-w-md text-white/80">
            The question service may be busy. Wait a few seconds and try again, or pick another area.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button onClick={loadQuestions} className="bg-[#FCC822] px-5 py-3 font-bold text-[#313131]">
              Try again
            </button>
            <button onClick={() => navigate("/")} className="border-2 border-white/40 px-5 py-3 font-bold">
              Choose another area
            </button>
          </div>
        </>
      ) : (
        <h2 className="text-2xl font-bold">
          Loading {category.id === ANY_CATEGORY.id ? "" : `${category.label} `}questions...
        </h2>
      )}
    </div>
  );
}

export default Quiz;
