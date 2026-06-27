import { useState } from 'react'
import { useGroups } from './hooks/useGroups'
import GroupFinder from './components/GroupFinder'
import GroupManager from './components/GroupManager'
import GroupList from './components/GroupList'
import LeadsModal from './components/LeadsModal'

export default function App() {
  const { groups, addGroup, addGroups, removeGroup } = useGroups()
  const [activeGroup, setActiveGroup] = useState(null)

  return (
    <div className="app">
      <header className="app-header">
        <h1>Facebook Lead Finder</h1>
        <p className="app-subtitle">
          Find local business Facebook groups and scrape them for web design leads
        </p>
      </header>

      <main className="app-main">
        <GroupFinder onAddGroups={addGroups} />
        <GroupManager onAddGroup={addGroup} onAddGroups={addGroups} />
        <GroupList
          groups={groups}
          onRemove={removeGroup}
          onGetLeads={setActiveGroup}
        />
      </main>

      {activeGroup && (
        <LeadsModal group={activeGroup} onClose={() => setActiveGroup(null)} />
      )}
    </div>
  )
}
