import{createCategory,deleteCategory,updateCategory,saveCategoryChildren}from"../actions";
import{getCategories}from"@/lib/queries";
import{getCategoryChildren}from"@/lib/category-groups";
import L2CategoryManager from "@/components/admin/L2CategoryManager";
export default async function CategoriesAdmin(){
  const [categories,childrenMap]=await Promise.all([getCategories(true),getCategoryChildren()]);
  return <>
    <div className="admin-actions"><div><h1>Product Categories</h1><p>Add and manage top-level categories. Open any top-level category to edit it and manage its level-2 categories.</p></div></div>

    <form className="admin-form" action={createCategory}>
      <h2 style={{marginTop:0}}>Add Category</h2>
      <div className="admin-form-grid">
        <label>Category Name *<input name="name" required placeholder="e.g. Solar Lighting"/></label>
        <label>URL Slug<input name="slug" placeholder="auto-created-from-name"/></label>
        <label>Sort Order<input name="sort_order" type="number" defaultValue="0"/></label>
        <label className="check"><input name="published" type="checkbox" defaultChecked/> Published</label>
      </div>
      <label>Description<textarea name="description" placeholder="Short category description for buyers and SEO"/></label>
      <button className="btn-primary">Add Category</button>
    </form>

    <h2 style={{marginTop:38}}>Current Categories</h2>
    <div className="admin-category-list">
      {categories.map(c=>{
        const children=childrenMap[c.id]||[];
        return <details className="admin-form compact l2-parent" key={c.id}>
          <summary><strong>{c.name}</strong><span>{children.length} sub-categories</span></summary>
          <form action={updateCategory.bind(null,c.id)}>
            <div className="admin-form-grid">
              <label>Name<input name="name" defaultValue={c.name} required/></label>
              <label>Slug<input name="slug" defaultValue={c.slug}/></label>
              <label>Sort Order<input name="sort_order" type="number" defaultValue={c.sort_order}/></label>
              <label className="check"><input name="published" type="checkbox" defaultChecked={c.published}/> Published</label>
            </div>
            <label>Description<textarea name="description" defaultValue={c.description}/></label>
            <div className="admin-row-actions">
              <button className="btn-primary">Save Category</button>
              {!c.id.startsWith("default-")&&<button formAction={deleteCategory.bind(null,c.id)} className="danger">Delete</button>}
            </div>
          </form>
          <L2CategoryManager children={children} action={saveCategoryChildren.bind(null,c.id)} />
        </details>;
      })}
    </div>
  </>
}
