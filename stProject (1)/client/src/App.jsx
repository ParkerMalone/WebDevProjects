import { useState } from 'react';
import CSLegendTable from './CSLegendTable';
import CustomHeader from './CustomHeader';
import NewCSLegendForm from './NewCSLegendForm';

function App() {
  const [legends, setLegends] = useState([
    {Id: "100", FirstName: "Alan", LastName: "Turing", BirthDate: "1912-06-23"},  
    {Id: "101", FirstName: "Grace", LastName: "Hopper", BirthDate: "1906-12-09"}, 
    {Id: "102", FirstName: "Linus", LastName: "Torvalds", BirthDate: "1969-12-28"}, 
    {Id: "103", FirstName: "Mark", LastName: "Mahoney", BirthDate: "1973-03-19", ImageUrl: "https://avatars.githubusercontent.com/u/934916?v=4"} 
  ]);

  function handleAddLegend(newLegend) {
    setLegends([...legends, newLegend]);
  }

  return (
    <div>
      <CustomHeader title="Computer Science Legends" subtitle="This is a page to hold information about CS legends." />
      <hr />
      <CSLegendTable legends={legends} />
      <hr /> 
      <NewCSLegendForm onAddLegend={handleAddLegend} />
    </div>
  );
}

export default App;
