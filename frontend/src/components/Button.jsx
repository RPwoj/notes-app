export default function Button({ type = 'button', onclickfunction, text, ...buttonProps }) {
    const btnClasses = 'btn ' + buttonProps.classes;
    return (
        <button className={btnClasses} type={type} onClick={onclickfunction} {...buttonProps}>{text}</button>
    )
}