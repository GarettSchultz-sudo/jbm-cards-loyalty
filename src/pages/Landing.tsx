import { Link } from 'react-router-dom';
import { CheckCircle, ChevronRight, ArrowRight } from 'lucide-react';
import { TIER_CONFIG } from '../types';
import { Logo, LogoCompact } from '../components/Logo';

export function Landing() {
  return (
    <div className="bg-[#1a2744] min-h-screen">
      {/* Navigation */}
      <nav className="border-b border-white/10">
        <div className="container">
          <div className="flex items-center justify-between h-20">
            <LogoCompact />
            <div className="flex items-center gap-8">
              <Link to="/login" className="btn-ghost text-sm font-semibold tracking-wide text-white/70 hover:text-white transition-colors">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary text-sm py-3 px-6">
                Join Now
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="section-sm">
        <div className="container">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            {/* Left - Logo and Headline */}
            <div className="flex-1 text-center lg:text-left">
              <div className="flex justify-center lg:justify-start mb-8">
                <Logo size="lg" />
              </div>
              <h1 className="text-white mb-6 text-5xl lg:text-6xl tracking-wide">
                Loyalty Program
              </h1>
              <p className="text-xl text-white/60 max-w-xl mb-10 leading-relaxed">
                Earn points on every purchase. Climb the tiers from Minor Leaguer to Hall of Fame
                and unlock exclusive rewards, credits, and perks.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <Link to="/register" className="btn btn-primary">
                  Create Free Account
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a href="#how-it-works" className="btn btn-secondary">
                  Learn More
                </a>
              </div>
            </div>
            {/* Right - Stats Panel */}
            <div className="w-full lg:w-auto">
              <div className="bg-[#0f1a2e] border border-white/10 p-8">
                <div className="grid grid-cols-1 gap-px bg-white/10">
                  <div className="bg-[#0f1a2e] p-6 text-center">
                    <p className="text-4xl font-bold text-white mb-1" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>5</p>
                    <p className="text-xs text-white/50 uppercase tracking-[0.15em]">Reward Tiers</p>
                  </div>
                  <div className="bg-[#0f1a2e] p-6 text-center">
                    <p className="text-4xl font-bold text-[#c41e3a] mb-1" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>$75+</p>
                    <p className="text-xs text-white/50 uppercase tracking-[0.15em]">In Potential Credits</p>
                  </div>
                  <div className="bg-[#0f1a2e] p-6 text-center">
                    <p className="text-4xl font-bold text-white mb-1" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>6</p>
                    <p className="text-xs text-white/50 uppercase tracking-[0.15em]">Ways to Earn</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="border-y border-white/10 bg-[#0f1a2e]">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/10">
            <div className="py-16 flex flex-col items-center justify-center text-center">
              <p className="text-xs text-white/40 uppercase tracking-[0.2em] mb-3">How It Works</p>
              <h4 className="text-white text-lg tracking-wide mb-2">Simple Steps</h4>
              <p className="text-sm text-white/50">Create, purchase, climb, reward</p>
            </div>
            <div className="py-16 flex flex-col items-center justify-center text-center">
              <p className="text-xs text-white/40 uppercase tracking-[0.2em] mb-3">Tier System</p>
              <h4 className="text-white text-lg tracking-wide mb-2">Five Levels</h4>
              <p className="text-sm text-white/50">Progress through annual points</p>
            </div>
            <div className="py-16 flex flex-col items-center justify-center text-center">
              <p className="text-xs text-white/40 uppercase tracking-[0.2em] mb-3">Earning Points</p>
              <h4 className="text-white text-lg tracking-wide mb-2">Six Methods</h4>
              <p className="text-sm text-white/50">Purchases to social bonuses</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="section">
        <div className="container">
          <div className="text-center mb-16">
            <p className="text-xs text-[#c41e3a] uppercase tracking-[0.2em] mb-4 font-semibold">How It Works</p>
            <h2 className="text-white">Simple Steps to Rewards</h2>
          </div>

          <div className="grid md:grid-cols-4 gap-px bg-white/10">
            {[
              { step: '01', title: 'Create Account', desc: 'Sign up for free and join the loyalty program' },
              { step: '02', title: 'Make Purchases', desc: 'Buy cards during sales and earn points automatically' },
              { step: '03', title: 'Climb Tiers', desc: 'Progress from Minor Leaguer to Hall of Fame' },
              { step: '04', title: 'Unlock Rewards', desc: 'Redeem credits and enjoy exclusive perks' },
            ].map((item, i) => (
              <div key={i} className="bg-[#1a2744] p-8">
                <p className="text-xs text-[#c41e3a] font-bold tracking-[0.15em] mb-4">{item.step}</p>
                <h4 className="text-white mb-2 tracking-wide">{item.title}</h4>
                <p className="text-sm text-white/50 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tier System */}
      <section className="section bg-[#0f1a2e]">
        <div className="container">
          <div className="flex flex-col items-center text-center mb-16">
            <p className="text-xs text-[#c41e3a] uppercase tracking-[0.2em] mb-4 font-semibold">Tier System</p>
            <h2 className="text-white mb-4">Five Levels of Rewards</h2>
            <p className="text-white/50 max-w-lg">
              Progress through tiers based on your annual points. Each tier unlocks bigger rewards.
            </p>
          </div>

          <div className="grid md:grid-cols-5 gap-px bg-white/10">
            {TIER_CONFIG.map((tier) => (
              <div key={tier.name} className="bg-[#1a2744] p-6">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-white tracking-wide">{tier.displayName}</h4>
                  {tier.creditAmount > 0 && (
                    <span className="text-sm font-bold text-[#c41e3a]">${tier.creditAmount}</span>
                  )}
                </div>
                <p className="text-xs text-white/40 uppercase tracking-[0.1em] mb-4">
                  {tier.minPoints.toLocaleString()}+ points
                </p>
                <ul className="space-y-2">
                  {tier.perks.map((perk, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-white/60">
                      <CheckCircle className="w-3 h-3 text-[#c41e3a] flex-shrink-0 mt-0.5" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <p className="text-center text-xs text-white/30 mt-8 tracking-wide">
            Points reset annually on January 1st. Tier credit history persists year over year.
          </p>
        </div>
      </section>

      {/* Ways to Earn */}
      <section className="section">
        <div className="container">
          <div className="flex flex-col items-center text-center mb-16">
            <p className="text-xs text-[#c41e3a] uppercase tracking-[0.2em] mb-4 font-semibold">Earning Points</p>
            <h2 className="text-white mb-4">Six Ways to Stack Points</h2>
            <p className="text-white/50 max-w-lg">
              From purchases to social media, every interaction brings you closer to the next tier.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-white/10">
            {[
              {
                title: 'Base Points',
                value: '1 pt / $1',
                desc: 'Every dollar you spend earns you one point. Simple as that.',
              },
              {
                title: 'Spending Bonus',
                value: '+10 pts',
                desc: 'Get 10 bonus points for every $100 spent in a single sale.',
              },
              {
                title: 'Bulk Claim Bonus',
                value: '+10 pts',
                desc: 'Claim 10+ cards in a single sale and earn a bonus.',
              },
              {
                title: 'Fast Pay Bonus',
                value: '+10 pts',
                desc: 'Pay within 12 hours of invoice to earn bonus points.',
              },
              {
                title: 'Monthly Streak',
                value: '+5 pts/mo',
                desc: 'Purchase in consecutive months. 5 pts for each month in streak.',
              },
              {
                title: 'Social Bonuses',
                value: '+5 to +15',
                desc: 'Retweet, tag buyers, post your stack—earn social bonuses.',
              },
            ].map((item, i) => (
              <div key={i} className="bg-[#1a2744] p-8">
                <div className="flex items-start justify-between mb-4">
                  <h4 className="text-white tracking-wide">{item.title}</h4>
                  <span className="text-sm font-bold text-[#c41e3a]">{item.value}</span>
                </div>
                <p className="text-sm text-white/50 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Bonus Details */}
      <section className="section bg-[#0f1a2e]">
        <div className="container-narrow">
          <div className="text-center mb-12">
            <p className="text-xs text-[#c41e3a] uppercase tracking-[0.2em] mb-4 font-semibold">Social Media</p>
            <h3 className="text-white">Social Bonus Breakdown</h3>
          </div>

          <div className="border border-white/10 bg-[#1a2744]">
            {[
              { action: 'Retweet a sale preview post', points: '+5 pts' },
              { action: 'Tag a potential buyer on a card post', points: '+5 pts' },
              { action: 'Tagged buyer actually purchases', points: '+10 pts' },
              { action: 'Post received stack and tag JBM', points: '+15 pts' },
            ].map((item, i, arr) => (
              <div
                key={i}
                className={`flex items-center justify-between p-6 ${
                  i < arr.length - 1 ? 'border-b border-white/10' : ''
                }`}
              >
                <p className="text-white/70">{item.action}</p>
                <span className="text-sm font-bold text-[#c41e3a]">{item.points}</span>
              </div>
            ))}
          </div>

          <p className="text-xs text-white/30 text-center mt-6 tracking-wide">
            Limit one tag/retweet bonus per stack sale
          </p>
        </div>
      </section>

      {/* HOF Highlight */}
      <section className="section">
        <div className="container-narrow">
          <div className="border-2 border-[#c41e3a] p-12 md:p-16">
            <div className="flex flex-col items-center justify-center text-center">
              <p className="text-xs text-[#c41e3a] uppercase tracking-[0.2em] mb-4 font-semibold">Elite Status</p>
              <h2 className="text-white mb-4">Hall of Fame</h2>
              <p className="text-white/50 max-w-md mb-8 leading-relaxed">
                Reach 1,000 points and achieve the ultimate status. HOF members get the most
                exclusive perks, including a recurring $5 credit on EVERY sale.
              </p>

              <div className="grid grid-cols-2 gap-px bg-white/10 w-full max-w-sm">
                <div className="bg-[#1a2744] p-6 flex flex-col items-center justify-center">
                  <p className="text-3xl font-bold text-white mb-1" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>$40</p>
                  <p className="text-xs text-white/40 uppercase tracking-[0.1em]">One-time credit</p>
                </div>
                <div className="bg-[#1a2744] p-6 flex flex-col items-center justify-center">
                  <p className="text-3xl font-bold text-[#c41e3a] mb-1" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>$5</p>
                  <p className="text-xs text-white/40 uppercase tracking-[0.1em]">On every sale</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section bg-[#c41e3a]">
        <div className="container-narrow">
          <div className="flex flex-col items-center justify-center text-center">
            <h2 className="text-white mb-4">Ready to Start Stacking?</h2>
            <p className="text-white/80 max-w-md mb-10 leading-relaxed">
              Join the JBM Cards Loyalty Program today and start earning rewards on every purchase.
            </p>
            <Link
              to="/register"
              className="btn"
              style={{ backgroundColor: 'white', color: '#c41e3a', borderColor: 'white' }}
            >
              Create Free Account
              <ChevronRight className="w-4 h-4" />
            </Link>
            <p className="text-sm text-white/60 mt-8">
              Already have an account?{' '}
              <Link to="/login" className="text-white underline underline-offset-4">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <LogoCompact />
            <div className="flex items-center gap-8 text-sm text-white/40">
              <a href="#" className="hover:text-white transition-colors">Discord</a>
              <a href="#" className="hover:text-white transition-colors">Twitter</a>
              <a href="#" className="hover:text-white transition-colors">Instagram</a>
            </div>
            <p className="text-xs text-white/30">© 2024 JBM Cards. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
