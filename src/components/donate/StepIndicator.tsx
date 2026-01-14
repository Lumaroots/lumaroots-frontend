interface Step {
  number: number;
  title: string;
  status: 'completed' | 'active' | 'inactive';
}

interface StepIndicatorProps {
  currentStep: number;
  steps: string[];
}

export function StepIndicator({ currentStep, steps }: StepIndicatorProps) {
  const getStepStatus = (stepNumber: number): Step['status'] => {
    if (stepNumber < currentStep) return 'completed';
    if (stepNumber === currentStep) return 'active';
    return 'inactive';
  };

  return (
    <div className="mb-6 sm:mb-12">
      {/* Container centered with max width */}
      <div className="max-w-3xl mx-auto px-2">
        <div className="flex items-center justify-between sm:justify-center">
          {steps.map((title, index) => {
            const stepNumber = index + 1;
            const status = getStepStatus(stepNumber);
            
            return (
              <div key={stepNumber} className="flex items-center flex-1 sm:flex-none">
                {/* Step Circle with Label */}
                <div className="flex flex-col items-center flex-1 sm:flex-none">
                  <div
                    className={`relative w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center font-bold text-base sm:text-lg transition-all duration-300 ${
                      status === 'completed'
                        ? 'bg-primary text-primary-foreground shadow-lg'
                        : status === 'active'
                        ? 'bg-primary text-primary-foreground ring-4 ring-primary/20 shadow-lg sm:scale-110'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {status === 'completed' ? (
                      <span className="text-lg sm:text-xl">✓</span>
                    ) : (
                      stepNumber
                    )}
                  </div>
                  <div className="mt-2 sm:mt-3 text-center px-1">
                    <p
                      className={`text-xs sm:text-sm font-semibold leading-tight ${
                        status === 'active'
                          ? 'text-primary'
                        : status === 'completed'
                          ? 'text-primary'
                          : 'text-muted-foreground'
                      }`}
                    >
                      {/* Mobile: show short version */}
                      <span className="sm:hidden">
                        {title.split(' ')[0]}
                      </span>
                      {/* Desktop: show full text */}
                      <span className="hidden sm:inline whitespace-nowrap">
                        {title}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Connector Line */}
                {index < steps.length - 1 && (
                  <div className="flex-1 sm:flex-none sm:w-24 md:w-32 lg:w-40 h-0.5 sm:h-1 mx-1 sm:mx-4 -mt-8 sm:-mt-12 relative">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        stepNumber < currentStep 
                          ? 'bg-primary' 
                          : 'bg-muted'
                      }`}
                    />
                    {/* Animated dots for active step - hidden on mobile */}
                    {stepNumber === currentStep && (
                      <div className="hidden sm:flex absolute top-0 left-0 h-full w-full items-center justify-center">
                        <div className="flex gap-2">
                          <div className="w-2 h-2 rounded-full bg-primary/60 animate-pulse" />
                          <div className="w-2 h-2 rounded-full bg-primary/60 animate-pulse delay-75" />
                          <div className="w-2 h-2 rounded-full bg-primary/60 animate-pulse delay-150" />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
