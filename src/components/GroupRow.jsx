export default function GroupRow({ group, onRemove, onGetLeads }) {
  return (
    <tr className="group-row">
      <td>
        <a href={group.url} target="_blank" rel="noopener noreferrer" className="group-url">
          {group.url}
        </a>
      </td>
      <td className="row-actions">
        <button className="btn btn-primary btn-sm" onClick={onGetLeads}>
          Get Leads
        </button>
        <button className="btn btn-danger btn-sm" onClick={onRemove}>
          Remove
        </button>
      </td>
    </tr>
  )
}
