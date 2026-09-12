import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, TrendingUp, AlertTriangle, Info, AlertCircle, Clock, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { aiInsights as mockInsights } from '@/mock/dashboard';

export interface AiInsight {
  id: string;
  text: string;
  severity: 'info' | 'warning' | 'critical';
  category: string;
  confidence: number;
  timestamp: string;
}

interface AiInsightsProps {
  title?: string;
  insights?: AiInsight[];
  variant?: 'compact' | 'full';
  className?: string;
}

const getSeverityIcon = (severity: string) => {
  switch (severity) {
    case 'critical':
      return <AlertCircle className="w-4 h-4 text-destructive" />;
    case 'warning':
      return <AlertTriangle className="w-4 h-4 text-amber-500" />;
    case 'info':
    default:
      return <TrendingUp className="w-4 h-4 text-emerald-500" />;
  }
};

const getSeverityBg = (severity: string) => {
  switch (severity) {
    case 'critical':
      return 'bg-destructive/10 border-destructive/20';
    case 'warning':
      return 'bg-amber-500/10 border-amber-500/20';
    case 'info':
    default:
      return 'bg-emerald-500/10 border-emerald-500/20';
  }
};

export function AiInsights({ 
  title = "AI Insights", 
  insights = mockInsights as AiInsight[], 
  variant = 'full',
  className 
}: AiInsightsProps) {
  const displayInsights = variant === 'compact' ? insights.slice(0, 3) : insights;

  return (
    <Card className={cn("overflow-hidden relative flex flex-col h-full", className)}>
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 via-emerald-500 to-teal-500" />
      <CardHeader className="pb-3 space-y-1 relative z-10">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <div className="p-1.5 rounded-md bg-emerald-500/10 text-emerald-500">
              <Sparkles className="w-4 h-4" />
            </div>
            {title}
          </CardTitle>
          <span className="text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full flex items-center gap-1 border border-emerald-500/20">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            Live
          </span>
        </div>
      </CardHeader>
      <CardContent className="flex-1 overflow-y-auto no-scrollbar pb-2">
        <div className="space-y-3">
          <AnimatePresence>
            {displayInsights.map((insight, i) => (
              <motion.div
                key={insight.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className={cn(
                  "p-3 rounded-lg border text-sm transition-colors",
                  getSeverityBg(insight.severity)
                )}
              >
                <div className="flex gap-3">
                  <div className="mt-0.5 shrink-0">
                    {getSeverityIcon(insight.severity)}
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="text-foreground leading-snug font-medium">{insight.text}</p>
                    
                    {variant === 'full' && (
                      <div className="flex items-center gap-3 pt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1 font-medium">
                          {insight.category}
                        </span>
                        <span className="flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3" />
                          {insight.confidence}% confidence
                        </span>
                        <span className="flex items-center gap-1 ml-auto">
                          <Clock className="w-3 h-3" />
                          {insight.timestamp}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </CardContent>
      <CardFooter className="pt-2 pb-4 border-t border-border/50 bg-muted/20">
        <div className="w-full flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Sparkles className="w-3 h-3" />
          Powered by BWM AI
        </div>
      </CardFooter>
    </Card>
  );
}
