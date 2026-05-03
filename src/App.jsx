import { useState } from "react";
import api from "./api/axios.js";

function App() {
  const [role, setRole] = useState("");
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showTips, setShowTips] = useState(false);
  const [answersHistory, setAnswersHistory] = useState([]);
  const [finalReport, setFinalReport] = useState(null);

  const roles = [
    "React Developer",
    "Node.js Developer",
    "Full Stack Engineer",
    "Java Backend Engineer",
    "Frontend Developer",
    "Python Developer",
    "DevOps Engineer",
    "Data Engineer",
    "Mobile Developer",
  ];

  const generateQuestions = async () => {
    setLoading(true);
    try {
      const response = await api.post("/questions", {
        role,
      });
      setQuestions(response.data.questions);
      setCurrentQuestionIndex(0);
      setEvaluation(null);
      setAnswer("");
      setAnswersHistory([]);
      setFinalReport(null);
      console.log(`Loaded ${response.data.questions.length} questions`);
    } catch (error) {
      console.error("Error:", error);
      alert("Failed to generate questions. Please try again.");
    }
    setLoading(false);
  };

  const submitAnswer = async () => {
    const currentQuestion = questions[currentQuestionIndex];
    setLoading(true);
    try {
      const response = await api.post("/evaluate", {
        question: currentQuestion.questionText,
        answer: answer,
      });

      const evaluationData = response.data;
      setEvaluation(evaluationData);

      // Save answer to history
      setAnswersHistory((prev) => [
        ...prev,
        {
          questionId: currentQuestion.id,
          questionText: currentQuestion.questionText,
          questionTitle: currentQuestion.title,
          userAnswer: answer,
          score: evaluationData.score,
          feedback: evaluationData.feedback,
        },
      ]);
    } catch (error) {
      console.error("Error:", error);
      alert("Failed to evaluate answer. Please try again.");
    }
    setLoading(false);
  };

  const nextQuestion = async () => {
    if (currentQuestionIndex + 1 < questions.length) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setAnswer("");
      setEvaluation(null);
    } else {
      // All questions completed - generate final report
      setLoading(true);
      try {
        const reportResponse = await api.post("/final-report", {
          role: role,
          answers: answersHistory,
        });
        setFinalReport(reportResponse.data);
      } catch (error) {
        console.error("Error generating report:", error);
        alert("Interview completed! But failed to generate report.");
      }
      setLoading(false);
    }
  };

  const restartInterview = () => {
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setEvaluation(null);
    setAnswer("");
    setAnswersHistory([]);
    setFinalReport(null);
    setRole("");
  };

  const currentQuestion = questions[currentQuestionIndex];
  const progress =
    ((currentQuestionIndex + (evaluation ? 1 : 0)) / questions.length) * 100;

  // Step 1: Select Role
  if (questions.length === 0 && !finalReport) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white p-8">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            AI Interview Prep
          </h1>
          <p className="text-gray-400 mb-8">
            Practice with AI-generated interview questions
          </p>

          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full max-w-md bg-gray-800 border border-gray-700 p-3 rounded-lg mb-4 text-white"
          >
            <option value="">Select a job role</option>
            {roles.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>

          <button
            onClick={generateQuestions}
            disabled={!role || loading}
            className="bg-blue-600 hover:bg-blue-700 px-8 py-3 rounded-lg font-semibold disabled:opacity-50 transition"
          >
            {loading ? "Generating Questions..." : "Start Interview"}
          </button>
        </div>
      </div>
    );
  }

  // Step 2: Show Final Report
  if (finalReport) {
    const getHireabilityColor = (status) => {
      if (status.includes("Strong Hire")) return "text-green-400";
      if (status.includes("Hire")) return "text-blue-400";
      if (status.includes("Lean Hire")) return "text-yellow-400";
      return "text-red-400";
    };

    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white p-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-2 text-blue-400">
              Interview Completed! 🎉
            </h1>
            <p className="text-gray-400">
              Here's your performance report for {role}
            </p>
          </div>

          <div className="bg-gray-800 rounded-lg p-6 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Overall Score</h2>
              <div className="text-5xl font-bold text-blue-400">
                {finalReport.overallScore}/{finalReport.overallScoreOutOf}
              </div>
            </div>

            <div className="w-full bg-gray-700 rounded-full h-4 mb-6">
              <div
                className="bg-blue-500 h-4 rounded-full transition-all duration-500"
                style={{
                  width: `${(finalReport.overallScore / finalReport.overallScoreOutOf) * 100}%`,
                }}
              ></div>
            </div>

            <div
              className={`text-xl font-semibold mb-4 ${getHireabilityColor(finalReport.hireability)}`}
            >
              {finalReport.hireability}
            </div>

            <p className="text-gray-300 mb-6">{finalReport.summary}</p>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-green-900/30 p-4 rounded-lg border border-green-500/30">
                <h3 className="text-green-400 font-semibold mb-2">
                  ✅ Strengths
                </h3>
                <ul className="list-disc list-inside text-gray-300">
                  {finalReport.strengths?.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-red-900/30 p-4 rounded-lg border border-red-500/30">
                <h3 className="text-red-400 font-semibold mb-2">
                  📉 Areas to Improve
                </h3>
                <ul className="list-disc list-inside text-gray-300">
                  {finalReport.weaknesses?.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 bg-blue-900/30 p-4 rounded-lg border border-blue-500/30">
              <h3 className="text-blue-400 font-semibold mb-2">
                📚 Recommendations
              </h3>
              <ul className="list-disc list-inside text-gray-300">
                {finalReport.recommendations?.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          </div>

          <button
            onClick={restartInterview}
            className="bg-blue-600 hover:bg-blue-700 px-8 py-3 rounded-lg font-semibold transition w-full"
          >
            Start New Interview →
          </button>
        </div>
      </div>
    );
  }

  // Step 3: Show Evaluation
  if (evaluation) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white p-8">
        <div className="max-w-3xl mx-auto">
          <div className="mb-4">
            <div className="flex justify-between text-sm text-gray-400 mb-1">
              <span>Progress</span>
              <span>
                {currentQuestionIndex + 1} of {questions.length} questions
              </span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>

          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">
              Question {currentQuestionIndex + 1} of {questions.length}
            </h2>
            <div className="text-4xl font-bold text-blue-400">
              {evaluation.score}/{evaluation.scoreOutOf}
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg p-6 mb-6">
            <p className="text-gray-400 text-sm mb-2">Your Answer:</p>
            <p className="text-white whitespace-pre-wrap">{answer}</p>
          </div>

          <div className="bg-gray-800 rounded-lg p-6 mb-6">
            <h3 className="text-xl font-semibold mb-3 text-green-400">
              📊 Feedback
            </h3>
            <p className="text-gray-300 mb-4">{evaluation.feedback}</p>

            <h4 className="font-semibold mb-2 text-green-300">✅ Strengths</h4>
            <ul className="list-disc list-inside mb-4 text-gray-300">
              {evaluation.strengths?.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>

            <h4 className="font-semibold mb-2 text-yellow-300">
              📈 Areas to Improve
            </h4>
            <ul className="list-disc list-inside mb-4 text-gray-300">
              {evaluation.improvements?.map((i, idx) => (
                <li key={idx}>{i}</li>
              ))}
            </ul>

            <h4 className="font-semibold mb-2 text-blue-300">
              💡 Sample Better Answer
            </h4>
            <p className="text-gray-300 bg-gray-700 p-3 rounded">
              {evaluation.sampleAnswer}
            </p>
          </div>

          <button
            onClick={nextQuestion}
            className="bg-blue-600 hover:bg-blue-700 px-8 py-3 rounded-lg font-semibold transition w-full"
            disabled={loading}
          >
            {loading
              ? "Loading..."
              : currentQuestionIndex + 1 === questions.length
                ? "Complete Interview"
                : "Next Question →"}
          </button>
        </div>
      </div>
    );
  }

  // Step 4: Show Current Question
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white p-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-4">
          <div className="flex justify-between text-sm text-gray-400 mb-1">
            <span>Progress</span>
            <span>
              {currentQuestionIndex + 1} of {questions.length} questions
            </span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">
            Question {currentQuestionIndex + 1} of {questions.length}
          </h2>
          {currentQuestion?.difficulty && (
            <span
              className={`px-3 py-1 rounded-full text-sm font-semibold
                            ${
                              currentQuestion.difficulty === "Easy"
                                ? "bg-green-600"
                                : currentQuestion.difficulty === "Medium"
                                  ? "bg-yellow-600"
                                  : "bg-red-600"
                            }`}
            >
              {currentQuestion.difficulty}
            </span>
          )}
        </div>

        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <div className="flex justify-between items-start mb-3">
            <h3 className="text-xl font-semibold text-blue-300">
              {currentQuestion?.title}
            </h3>
            {currentQuestion?.category && (
              <span className="text-xs text-gray-400 bg-gray-700 px-2 py-1 rounded">
                {currentQuestion.category}
              </span>
            )}
          </div>
          <p className="text-white text-lg leading-relaxed">
            {currentQuestion?.questionText}
          </p>

          <button
            onClick={() => setShowTips(!showTips)}
            className="mt-4 text-sm text-gray-400 hover:text-white"
          >
            {showTips ? "Hide" : "Show"} Interviewer Tips
          </button>

          {showTips && (
            <div className="mt-3 p-4 bg-gray-700 rounded border-l-4 border-yellow-500">
              <p className="text-yellow-300 text-sm font-semibold mb-1">
                💡 Interviewer Notes
              </p>
              <p className="text-gray-300 text-sm">
                {currentQuestion?.notesForInterviewer}
              </p>
            </div>
          )}
        </div>

        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg p-4 mb-4 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
          rows="8"
          placeholder="Type your answer here..."
        />

        <button
          onClick={submitAnswer}
          disabled={!answer.trim() || loading}
          className="bg-green-600 hover:bg-green-700 px-8 py-3 rounded-lg font-semibold disabled:opacity-50 transition w-full"
        >
          {loading ? "Evaluating..." : "Submit Answer →"}
        </button>
      </div>
    </div>
  );
}

export default App;
