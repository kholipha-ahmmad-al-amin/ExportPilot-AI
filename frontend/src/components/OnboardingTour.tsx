import React, { useEffect } from 'react';
import { useGuide } from './SpotlightGuide';

export interface TourStep {
  targetSelector: string;
  workspaceStep?: 1 | 2 | 3 | 4 | 5;
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  descriptionEn: string;
  badgeBn: string;
  badgeEn: string;
}

export const WORKSPACE_TOUR_STEPS: TourStep[] = [];

interface OnboardingTourProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateStep?: (step: 1 | 2 | 3 | 4 | 5) => void;
}

export const OnboardingTour: React.FC<OnboardingTourProps> = ({
  isOpen,
  onClose,
  onNavigateStep,
}) => {
  const { registerWorkspaceCallbacks, startGuide } = useGuide();

  useEffect(() => {
    if (!onNavigateStep) return;
    return registerWorkspaceCallbacks({ onWorkspaceStepChange: onNavigateStep });
  }, [onNavigateStep, registerWorkspaceCallbacks]);

  useEffect(() => {
    if (!isOpen) return;
    startGuide('workspace');
    onClose();
  }, [isOpen, startGuide, onClose]);

  return null;
};
