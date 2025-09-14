function NewCSLegendForm({ onAddLegend }) {
    function handleSubmit(event) {
      event.preventDefault();
  
      const newLegend = {
        firstName: event.target.firstName.value,
        lastName: event.target.lastName.value,
        birthDate: event.target.birthDate.value,
        imageUrl: event.target.imageUrl.value
      };
  
      onAddLegend(newLegend);
  
      event.target.reset();
    }
  
    return (
      <div>
        <h4>
          Enter in information about another CS legend:
        </h4>
  
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="firstName">First Name</label>
            <input type="text" className="form-control" name="firstName" id="firstName" />
          </div>
          <div className="form-group">
            <label htmlFor="lastName">Last Name</label>
            <input type="text" className="form-control" name="lastName" id="lastName" />
          </div>
          <div className="form-group">
            <label htmlFor="birthDate">Birth Date</label>
            <input type="text" className="form-control" name="birthDate" id="birthDate" placeholder="YYYY-MM-DD" />
          </div>
          <div className="form-group">
            <label htmlFor="lastName">Image Url</label>
            <input type="text" className="form-control" name="imageUrl" id="imageUrl" />
          </div>
          <button type="submit" className="btn btn-primary">Submit</button>
        </form>
      </div>
    );
  }
  
  export default NewCSLegendForm;