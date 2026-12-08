import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import {
  LuArrowDown,
  LuArrowRight,
  LuCalendarDays,
  LuCheck,
  LuLeaf,
  LuMenu,
  LuRefrigerator,
  LuSearch,
  LuShoppingBasket,
  LuSparkles,
  LuTrash2,
  LuX,
} from "react-icons/lu";
import { UserContext } from "../context/userContext";

const dashboardForRole = {
  superadmin: "/superadmin/dashboard",
  admin: "/admin/dashboard",
  member: "/user/dashboard",
};

const features = [
  { icon: LuRefrigerator, title: "Food inventory", description: "Know what is at home, how much you have, and where it is stored." },
  { icon: LuCalendarDays, title: "Meal planning", description: "Plan breakfast, lunch, and dinner across a simple weekly calendar." },
  { icon: LuSearch, title: "Recipe management", description: "Find recipes and use ingredients already waiting in your kitchen." },
  { icon: LuShoppingBasket, title: "Shopping lists", description: "Keep shopping organized and check what you already have before buying." },
  { icon: LuCheck, title: "Expiration tracking", description: "See what should be used soon and keep important dates in view." },
  { icon: LuTrash2, title: "Food waste tracking", description: "Record what gets discarded and learn how to make less waste over time." },
];

const steps = [
  { number: "01", title: "Organize your food", description: "Add the ingredients you already have at home." },
  { number: "02", title: "Plan your meals", description: "Choose recipes and map out the week ahead." },
  { number: "03", title: "Make every ingredient count", description: "Use food before it expires and shop with a plan." },
];

const Home = () => {
  const { user } = useContext(UserContext);
  const [menuOpen, setMenuOpen] = useState(false);
  const dashboardPath = dashboardForRole[user?.role];

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="min-h-screen bg-white text-gray-800">
      <header className="sticky top-0 z-40 border-b border-green-50 bg-white/95 backdrop-blur">
        <nav aria-label="Main navigation" className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <a href="#home" onClick={closeMenu} className="flex items-center gap-2 text-xl font-bold tracking-tight text-green-800">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-green-100 text-green-700"><LuLeaf className="text-xl" /></span>
            FoodTracker
          </a>

          <div className="hidden items-center gap-8 md:flex">
            <a className="text-sm font-medium text-gray-600 transition hover:text-green-700" href="#home">Home</a>
            <a className="text-sm font-medium text-gray-600 transition hover:text-green-700" href="#about">About</a>
            <a className="text-sm font-medium text-gray-600 transition hover:text-green-700" href="#features">Features</a>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            {dashboardPath && <Link className="px-3 py-2 text-sm font-semibold text-green-800 hover:text-green-700" to={dashboardPath}>Dashboard</Link>}
            <Link className="px-3 py-2 text-sm font-semibold text-gray-700 transition hover:text-green-700" to="/login">Login</Link>
            <Link className="card-btn-fill !rounded-full !px-5 !py-2.5" to="/signup">Get Started</Link>
          </div>

          <button type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)} className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-700 md:hidden">
            {menuOpen ? <LuX className="text-xl" /> : <LuMenu className="text-xl" />}
          </button>
        </nav>
        {menuOpen && <div className="border-t border-gray-100 bg-white px-5 py-4 shadow-lg md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            <a onClick={closeMenu} className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-green-50" href="#home">Home</a>
            <a onClick={closeMenu} className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-green-50" href="#about">About</a>
            <a onClick={closeMenu} className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-green-50" href="#features">Features</a>
            {dashboardPath && <Link onClick={closeMenu} className="rounded-lg px-3 py-2.5 text-sm font-medium text-green-800 hover:bg-green-50" to={dashboardPath}>Dashboard</Link>}
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-gray-100 pt-3">
              <Link onClick={closeMenu} className="card-btn justify-center" to="/login">Login</Link>
              <Link onClick={closeMenu} className="card-btn-fill justify-center" to="/signup">Get Started</Link>
            </div>
          </div>
        </div>}
      </header>

      <main>
        <section id="home" className="scroll-mt-20 overflow-hidden bg-gradient-to-br from-green-50 via-white to-lime-50">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:py-24 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-28">
            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 rounded-full border border-green-100 bg-white px-4 py-2 text-xs font-semibold text-green-800 shadow-sm"><LuSparkles /> A simpler way to care for your food</span>
              <h1 className="mt-6 max-w-2xl text-4xl font-bold leading-tight tracking-tight text-green-950 sm:text-5xl lg:text-6xl">Manage Your Food.<br /><span className="text-green-600">Reduce Your Waste.</span></h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-gray-600 sm:text-lg">Organize your food inventory, plan your meals, discover recipes, and reduce unnecessary food waste — all in one place.</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link to="/signup" className="card-btn-fill !rounded-full !px-7 !py-3.5">Get Started <LuArrowRight /></Link>
                <a href="#features" className="card-btn !rounded-full !px-7 !py-3.5">Explore Features <LuArrowDown /></a>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-gray-500">
                <span className="inline-flex items-center gap-2"><LuCheck className="text-green-600" /> Plan with what you have</span>
                <span className="inline-flex items-center gap-2"><LuCheck className="text-green-600" /> Keep dates in view</span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
              <div className="absolute -left-6 -top-6 h-32 w-32 rounded-full bg-lime-200/60 blur-2xl" />
              <div className="absolute -bottom-8 -right-4 h-40 w-40 rounded-full bg-green-200/60 blur-3xl" />
              <div className="relative overflow-hidden rounded-[2rem] border-8 border-white shadow-2xl shadow-green-900/10">
                <img className="h-[360px] w-full object-cover sm:h-[460px]" src="https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1200&q=85" alt="A fresh colorful salad made with vegetables and greens" fetchPriority="high" />
                <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/70 bg-white/90 p-4 shadow-lg backdrop-blur sm:inset-x-6 sm:bottom-6 sm:p-5">
                  <div className="flex items-center justify-between gap-4">
                    <div><p className="text-xs font-medium uppercase tracking-wider text-green-700">A little more mindful</p><p className="mt-1 text-sm font-semibold text-gray-900 sm:text-base">Use what you have. Enjoy what you make.</p></div>
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-green-100 text-green-700"><LuLeaf className="text-xl" /></span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="scroll-mt-20 px-5 py-16 md:py-24 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-20">
            <div><p className="text-sm font-bold uppercase tracking-[0.18em] text-green-700">A calmer kitchen starts here</p><h2 className="mt-4 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">Make food planning feel simple.</h2></div>
            <div className="space-y-4 text-base leading-7 text-gray-600">
              <p>FoodTracker is a platform food management system designed to help households organize their food inventory, plan meals efficiently, keep track of expiration dates, and reduce food waste.</p>
              <p>When you know what is already in your kitchen, it is easier to plan around available ingredients before buying more. A little planning can help food get used in time, make shopping more focused, and make everyday meals easier to decide.</p>
            </div>
          </div>
        </section>

        <section id="features" className="scroll-mt-20 bg-gray-50 px-5 py-16 md:py-24 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center"><p className="text-sm font-bold uppercase tracking-[0.18em] text-green-700">Everything in one place</p><h2 className="mt-4 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">A smarter rhythm for your kitchen</h2><p className="mt-4 text-gray-600">Simple tools to help you see what you have, decide what to make, and shop with confidence.</p></div>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map(({ icon: Icon, title, description }, index) => <article key={title} className="group rounded-3xl border border-gray-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-green-900/5 sm:p-7">
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${index % 2 ? "bg-lime-50 text-lime-700" : "bg-green-50 text-green-700"}`}><Icon className="text-2xl" /></span>
                <h3 className="mt-5 text-lg font-semibold text-gray-900">{title}</h3><p className="mt-2 text-sm leading-6 text-gray-600">{description}</p>
              </article>)}
            </div>
          </div>
        </section>

        <section className="px-5 py-16 md:py-24 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center"><p className="text-sm font-bold uppercase tracking-[0.18em] text-green-700">How it works</p><h2 className="mt-4 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">Three steps to a more organized kitchen</h2></div>
            <div className="relative mt-12 grid gap-8 md:grid-cols-3 md:gap-6">
              <div className="absolute left-[17%] right-[17%] top-8 hidden border-t-2 border-dashed border-green-200 md:block" />
              {steps.map((step) => <article key={step.number} className="relative text-center">
                <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border-4 border-white bg-green-100 text-lg font-bold text-green-800 shadow-sm">{step.number}</div>
                <h3 className="mt-5 font-semibold text-gray-900">{step.title}</h3><p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-gray-600">{step.description}</p>
              </article>)}
            </div>
          </div>
        </section>

        <section className="px-5 pb-16 md:pb-24 lg:px-8">
          <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-green-800 px-6 py-12 text-center text-white sm:px-12 sm:py-16">
            <div className="mx-auto max-w-2xl"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-lime-200"><LuLeaf className="text-2xl" /></span><h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Start Managing Your Food Smarter.</h2><p className="mt-4 leading-7 text-green-100">Take control of your kitchen, organize your meals, and make every ingredient count.</p><Link to="/signup" className="mt-7 inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-green-800 shadow-sm transition hover:bg-green-50">Get Started <LuArrowRight /></Link></div>
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-100 bg-white px-5 py-10 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
          <div><a href="#home" className="inline-flex items-center gap-2 text-lg font-bold text-green-800"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-100 text-green-700"><LuLeaf /></span>FoodTracker</a><p className="mt-3 max-w-sm text-sm leading-6 text-gray-500">A thoughtful way to organize food, plan meals, and make less go to waste.</p></div>
          <div><h2 className="text-sm font-semibold text-gray-900">Explore</h2><div className="mt-3 flex flex-col items-start gap-2.5 text-sm text-gray-500"><a className="hover:text-green-700" href="#home">Home</a><a className="hover:text-green-700" href="#about">About</a><a className="hover:text-green-700" href="#features">Features</a></div></div>
          <div><h2 className="text-sm font-semibold text-gray-900">Your account</h2><div className="mt-3 flex flex-col items-start gap-2.5 text-sm text-gray-500"><Link className="hover:text-green-700" to="/login">Login</Link><Link className="hover:text-green-700" to="/signup">Sign up</Link>{dashboardPath && <Link className="hover:text-green-700" to={dashboardPath}>Dashboard</Link>}</div></div>
        </div>
        <div className="mx-auto mt-8 max-w-7xl border-t border-gray-100 pt-5 text-xs text-gray-400">© {new Date().getFullYear()} FoodTracker. All rights reserved.</div>
      </footer>
    </div>
  );
};

export default Home;
