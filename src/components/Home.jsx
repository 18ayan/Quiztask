import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { setPlayerEmail } from "../leaderboard";
import { CATEGORIES, getCategory, setCategory } from "../categories";

function Home() {
    const navigate = useNavigate();
    const [categoryId, setCategoryId] = useState(() => getCategory().id);

    const handleSubmit = (event) => {
      event.preventDefault();
      setPlayerEmail(event.target.elements.email.value);
      setCategory(categoryId);
      navigate("/quiz");
    };

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#313131] p-3 md:p-10">
      <div className="flex flex-1 flex-col rounded-2xl bg-[#FCC822] py-3 pl-3 shadow-2xl md:py-6 md:pl-6">
        <div className="flex flex-1 items-center justify-center gap-10 rounded-2xl bg-[#545757] p-5 md:p-10">
          <form className="flex w-full max-w-xl flex-col gap-7 font-bold text-white" onSubmit={handleSubmit}>
            <h1 className="text-4xl md:text-5xl">Welcome back!</h1>

            <div className="relative w-full max-w-sm text-sm">
              <label htmlFor="email" className="absolute -top-2.5 bg-[#545757] py-1 pr-1 leading-3">
                Enter email to start
              </label>
              <input
                id="email"
                className="w-full rounded-none border border-[#FCC822] bg-transparent px-3 py-3 text-[#FCC822] outline-none focus-visible:ring-2 focus-visible:ring-[#FCC822]"
                type="email"
                name="email"
                required
              />
            </div>

            <fieldset>
              <legend className="text-lg">Choose your quiz area</legend>
              <p className="mb-3 text-sm font-normal text-white/80">All 15 questions will come from the area you pick.</p>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((category) => (
                  <label key={category.id} className="cursor-pointer">
                    <input
                      type="radio"
                      name="category"
                      value={category.id}
                      checked={categoryId === category.id}
                      onChange={() => setCategoryId(category.id)}
                      className="peer sr-only"
                    />
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/40 px-3 py-1.5 text-sm font-semibold transition hover:bg-white/10 peer-checked:border-[#FCC822] peer-checked:bg-[#FCC822] peer-checked:text-[#313131] peer-focus-visible:ring-2 peer-focus-visible:ring-white">
                      <span aria-hidden="true">{category.icon}</span>
                      {category.label}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <button
              className="w-fit bg-[#FCC822] px-5 py-3 text-lg text-[#313131] transition hover:brightness-110 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/60"
              type="submit"
            >
              Start Quiz
            </button>
          </form>
          <img src={`${process.env.PUBLIC_URL}/quiz2.png`} alt="" className="hidden w-[340px] shrink-0 lg:block" />
        </div>
      </div>
    </div>
  );
}

export default Home;
