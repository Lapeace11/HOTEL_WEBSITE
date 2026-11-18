import {useState} from "react"
function RegistrationForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    Age: "",
    gender: "",
    course: "",
  });

  function handleChange(event) {
    const { name, value, files } = event.target;
    
    setFormData({
      ...formData,
      [name]: files ? files[0] : value,
    });
  }
  
  function handleSubmit(event) {
    event.preventDefault();
    alert("Registration Successful!");
  }

  return (
    <div class="container">
      <h1>Attendance Registration Form</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="name">Name:</label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
        />
        
        <label htmlFor="email">Email:</label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
        />
        
        <label>Age</label>
        <input
          type="number"
          name="age"
          value={formData.age}
          onChange={handleChange}
          required
        />
        
        <label>Gender</label>
        <select
          name="gender"
          value={formData.gender}
          onChange={handleChange}
          required
        >
          <option value="">Select Gender</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>

        <label>Course</label>
        <select
          name="course"
          value={formData.course}
          onChange={handleChange}
          required
        >
          <option value="">Select Course</option>
          <option value="course1">MATHS</option>
          <option value="course2">PHYSICS</option>
          <option value="course3">CHEMISTRY</option>
        </select>

        <button type="submit">Submit</button>
      </form>
    </div>
  );
}
export default RegistrationForm; 