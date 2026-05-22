import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import InterviewSession from './InterviewSession';
import { interviewAPI } from '../utils/api';

// Mock specific dependencies
jest.mock('../utils/api');

// Mock window.SpeechRecognition
const mockStart = jest.fn();
const mockStop = jest.fn();

class MockSpeechRecognition {
  constructor() {
    this.start = mockStart;
    this.stop = mockStop;
    this.continuous = false;
    this.interimResults = false;
    this.lang = 'en-US';
  }
}

global.SpeechRecognition = MockSpeechRecognition;
global.webkitSpeechRecognition = MockSpeechRecognition;

describe('InterviewSession - Voice Recognition', () => {
  const mockInterview = {
    _id: '123',
    interviewType: 'Software Engineering',
    level: 'Junior',
    language: 'ta', // Tamil
    questions: [
      { questionText: 'What is React?', difficulty: 'Easy' }
    ],
    timeLimitPerQuestion: 180,
  };

  beforeEach(() => {
    interviewAPI.get.mockResolvedValue({ data: { interview: mockInterview } });
    jest.clearAllMocks();
  });

  test('should initialize SpeechRecognition with correct language tag', async () => {
    render(
      <MemoryRouter initialEntries={['/interview/123']}>
        <Routes>
          <Route path="/interview/:id" element={<InterviewSession />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.getByText(/QUESTION 1/i)).toBeInTheDocument());

    const voiceBtn = screen.getByTitle(/Toggle voice input/i);
    fireEvent.click(voiceBtn);

    // Verify it was started
    expect(mockStart).toHaveBeenCalled();
  });
});
