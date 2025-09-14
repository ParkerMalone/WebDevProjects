function CSLegendTable({ legends }) {
    return (
      <table id="legendTable" className="table table-bordered table-hover">
        <thead>
          <tr>
            <th>Name</th><th>Birth</th><th>Pictures</th>
          </tr>
        </thead>
        <tbody>
          {legends.map(legend => {
            return (
              <tr key={legend.Id}>
                <td>{legend.FirstName} {legend.LastName}</td>
                <td>{legend.BirthDate}</td>
                {legend.ImageUrl ? <td><img src={legend.ImageUrl} height="100px" className="rounded" alt={legend.FirstName + " " + legend.LastName} /></td> : <td>None</td>}
              </tr>
            );
          })}
        </tbody>
      </table>
    );
  }
  
  export default CSLegendTable;