import { useState } from 'react'

const DIFFICULTIES = ['easy', 'medium', 'hard'];

const App = () => {
  const [topic, setTopic] = useState('');
  const [numQuestions, setNumQuestions] = useState(5);
  const [difficulty, setDifficulty] = useState('medium');
  const [response, setResponse] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResponse('');

    const trimTopic = topic.trim();
    const count = Number(numQuestions);

    if(!trimTopic) {
      setError('Please enter a topic.');
      return ;
    }

    if(!Number.isInteger(count) || count < 5 || count > 10) {
      setError('Number of questions must be an integer between 5 and 10.');
      return ;
    }

    setIsLoading(true);

    try {
      const res = await fetch('http://localhost:3000/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          topic: trimTopic,
          numQuestions: count,
          difficulty,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Request failed (${res.status}).`);
      }
      if (typeof data.response !== 'string' || data.response.trim() === '') {
        throw new Error('The server returned an empty response.');
      }

      setResponse(data.response);
      setTopic('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
      console.error('Error:', err);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className='flex min-h-screen flex-col items-center justify-center gap-3 p-4'>
      <form onSubmit={handleSubmit} className='flex w-64 flex-col gap-3'>
        <label className='flex flex-col gap-1 text-sm'>
          Topic
          <input
            type='text'
            className='rounded border px-3 py-2 text-base'
            placeholder='e.g. JavaScript closures'
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            required
          />
        </label>

        <label className='flex flex-col gap-1 text-sm'>
          Number of Questions (5–10)
          <input
            type='number'
            min={5}
            max={10}
            step={1}
            className='rounded border px-3 py-2 text-base'
            value={numQuestions}
            onChange={(e) => setNumQuestions(e.target.value)}
            required
          />
        </label>

        <label className='flex flex-col gap-1 text-sm'>
          Difficulty
          <select
            className='rounded border px-3 py-2 text-base capitalize'
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
          >
            {DIFFICULTIES.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </label>

        <button
          type='submit'
          className='rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50'
          disabled={isLoading}
        >
          {isLoading ? 'Generating...' : 'Generate Quiz'}
        </button>
      </form>

      {error && <p role='alert' className='text-red-600'>{error}</p>}
      {response && <p aria-live='polite' className='max-w-xl whitespace-pre-wrap'>{response}</p>}
    </main>
  )
}

export default App