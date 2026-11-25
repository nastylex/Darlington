export function AboutSection() {
  return (
    <section
      id="about"
      className="relative bg-black border-t border-white/10 py-20 md:py-28 px-5 sm:px-8 lg:px-12"
      aria-labelledby="about-heading"
    >
      <div className="max-w-[1280px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Editorial Lead & Profile Specs */}
          <div className="lg:col-span-5 lg:sticky lg:top-10">
            <p className="font-mono-meta text-xs uppercase tracking-[0.18em] text-[#DEC1FC]">
              About Darlington
            </p>
            <h2
              id="about-heading"
              className="mt-3 text-3xl sm:text-5xl font-light tracking-[-0.03em] leading-[1.08] text-white text-balance"
            >
              Ryeko Daniel Kakoba
            </h2>
            <p className="mt-3 font-mono-meta text-xs text-[#a1a1aa]">
              17-year-old Ugandan artist · Student · Pop storyteller
            </p>

            <div className="mt-8 border border-white/12 bg-[#08080b] p-5">
              <div className="aspect-[3/3.6] w-full overflow-hidden bg-black">
                <img
                  src="/assets/aistudio/213d42ba-2169-493c-bf21-4dd453ea4485_53d72ad8.jpeg"
                  alt="Darlington studio portrait"
                  className="w-full h-full object-cover object-[50%_18%]"
                  referrerPolicy="no-referrer"
                />
              </div>

              <dl className="mt-5 divide-y divide-white/10 text-xs">
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="font-mono-meta uppercase tracking-[0.1em] text-[#8e8e98]">
                    Stage Name
                  </dt>
                  <dd className="text-white">Darlington</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="font-mono-meta uppercase tracking-[0.1em] text-[#8e8e98]">
                    Real Name
                  </dt>
                  <dd className="text-white">Ryeko Daniel Kakoba</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="font-mono-meta uppercase tracking-[0.1em] text-[#8e8e98]">
                    Age
                  </dt>
                  <dd className="text-white tabular-nums">17</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="font-mono-meta uppercase tracking-[0.1em] text-[#8e8e98]">
                    Home
                  </dt>
                  <dd className="text-white">Uganda</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="font-mono-meta uppercase tracking-[0.1em] text-[#8e8e98]">
                    Sound
                  </dt>
                  <dd className="text-white">Upbeat, Motivational Pop</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="font-mono-meta uppercase tracking-[0.1em] text-[#8e8e98]">
                    Debut Single
                  </dt>
                  <dd className="text-white">Story of My Life (Pop Single)</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="font-mono-meta uppercase tracking-[0.1em] text-[#8e8e98]">
                    Contact
                  </dt>
                  <dd className="text-white">
                    <a
                      href="mailto:dkakoba5@gmail.com"
                      className="hover:text-[#DEC1FC] transition-colors"
                    >
                      dkakoba5@gmail.com
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Right Column: Clean Artist Bio Prose */}
          <div className="lg:col-span-7 space-y-8 lg:pt-8">
            <p className="text-xl sm:text-2xl font-light leading-[1.48] tracking-[-0.015em] text-white text-balance">
              Darlington, real name Ryeko Daniel Kakoba, is a 17-year-old Ugandan artist and student making pop music that drives personal growth.
            </p>

            <div className="h-[1px] bg-white/10" aria-hidden="true" />

            <div className="space-y-6 text-base sm:text-lg font-light leading-[1.75] text-[#d4d4dc] max-w-[65ch]">
              <p>
                His sound is upbeat, energetic, and motivational — music that pushes you forward. Darlington uses pop to speak honestly about life, growing up, and becoming better every day. From chasing dreams, to learning from mistakes, to finding confidence, he turns real experiences into songs that inspire people to keep going.
              </p>

              <p>
                His debut single, <em className="text-white not-italic font-normal">Story of My Life</em>, is out now, and it marks the beginning of his journey. It&apos;s a personal, driving anthem about where he has been, what he has learned, and where he is going — a song for anyone trying to grow into a better version of themselves.
              </p>

              <p>
                Darlington is young, focused, and driven by a love for storytelling through music. Every song he makes is a new chapter, and he wants his listeners to grow with him.
              </p>

              <p className="text-white font-normal">
                This is only the beginning. There is more music, more energy, and more growth still to come.
              </p>
            </div>

            <div className="pt-6 border-t border-white/10 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono-meta text-xs text-[#a1a1aa]">
              <span>Chasing dreams</span>
              <span aria-hidden="true">·</span>
              <span>Learning from mistakes</span>
              <span aria-hidden="true">·</span>
              <span>Finding confidence</span>
              <span aria-hidden="true">·</span>
              <span>Growing every day</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
