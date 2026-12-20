import { PlusCircle, Sparkles, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useFitness } from '../context/FitnessContext';

export default function DemoBanner() {
  const { isShowingDemo, dismissDemoPreview } = useFitness();

  if (!isShowingDemo) return null;

  return (
    <div className="bento-card border-[#FFB547]/40 bg-[#19231F] p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFB547]/15 text-[#FFB547] border border-[#FFB547]/30">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-[#FFB547]/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FFB547]">
                Demo Preview Active
              </span>
              <h3 className="text-sm font-bold text-[#F4F7F2]">
                Exploring Sample Monday–Sunday Metrics
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-[#A1ADA5]">
              Sample records are isolated from your personal database. Log a real activity or switch to your own records anytime.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link to="/add-activity" className="btn-primary py-2 text-xs">
            <PlusCircle className="h-3.5 w-3.5" />
            Log Real Activity
          </Link>
          <button type="button" onClick={dismissDemoPreview} className="btn-secondary py-2 text-xs">
            <X className="h-3.5 w-3.5" />
            Use My Real Records
          </button>
        </div>
      </div>
    </div>
  );
}
