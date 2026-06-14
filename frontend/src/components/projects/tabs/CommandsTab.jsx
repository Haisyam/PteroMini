import { useState } from 'react';
import CommandPanel from '../../commands/CommandPanel';

export default function CommandsTab({ slug, onRunCommand }) {
  const [runningCommand, setRunningCommand] = useState(null);

  const handleRunCommand = async (commandKey) => {
    setRunningCommand(commandKey);
    try {
      await onRunCommand?.(commandKey);
    } catch {
      // Error handled by parent
    } finally {
      setRunningCommand(null);
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium text-zinc-400">Available Commands</h3>
      <CommandPanel onRunCommand={handleRunCommand} runningCommand={runningCommand} />
    </div>
  );
}
