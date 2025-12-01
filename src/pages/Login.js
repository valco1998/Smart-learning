import React, { useRef } from 'react'
import { auth } from "../firebase/config/firebase"
import { useLoginFire } from "../firebase/hooks/fireAuthHooks"
import { useNavigate } from 'react-router-dom';


export default function Login() {
  const mailRef = useRef();
  const passRef = useRef();
  const { error, login } = useLoginFire(auth)
  const navigate = useNavigate(auth)

  const onSub = async (e) => {
    e.preventDefault();
    const email = mailRef.current.value;
    const pass = passRef.current.value;
    try {
      const data = await login(email, pass);
      console.log(data);
      if (data.uid) {
        alert("success");
        navigate("/")
      }

    }
    catch (err) {
      console.log(err);
    }
    // console.log(email, pass);
    // await signup(email,pass);
  }

  return (
    <div className='container'>
      <h2>Log in</h2>
      <form onSubmit={onSub} className='col-md-6'>
        <label>Email:</label>
        <input ref={mailRef} type="email" className='form-control' />
        <label>Password:</label>
        <input ref={passRef} type="text" className='form-control' />
        <h3 className='text-danger'>{error}</h3>
        <button className='btn btn-success mt-3'>Log in</button>
      </form>
    </div>
  )
}
