import GroupRow from './GroupRow'

export default function GroupList({ groups, onRemove, onGetLeads }) {
  if (groups.length === 0) {
    return (
      <div className="empty-state">
        <p>No groups added yet. Add a Facebook group URL above or upload a CSV.</p>
      </div>
    )
  }

  return (
    <div className="group-list">
      <h2>Groups ({groups.length})</h2>
      <table className="groups-table">
        <thead>
          <tr>
            <th>Facebook Group URL</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {groups.map((group) => (
            <GroupRow
              key={group.id}
              group={group}
              onRemove={() => onRemove(group.id)}
              onGetLeads={() => onGetLeads(group)}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}
