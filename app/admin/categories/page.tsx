import{createCategory,deleteCategory,updateCategory,saveCategoryChildren}from"../actions";
import{getCategories}from"@/lib/queries";
import{getCategoryChildren}from"@/lib/category-groups";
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
        return <details className="admin-form compact l2-parent" key={c.id} data-l2-parent data-parent-id={c.id}>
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

          <form className="l2-form" action={saveCategoryChildren.bind(null,c.id)} data-l2-form>
            <input type="hidden" name="children_json" data-l2-json value=""/>
            <p className="l2-intro">Level-2 categories appear under this category in the two-level product menu. Leave empty to keep this category at the top level only.</p>
            <div className="l2-rows" data-l2-rows>
              {children.map(child=><div className="l2-row" data-l2-row key={child.id}>
                <input type="hidden" data-l2-id value={child.id}/>
                <div className="admin-form-grid">
                  <label>L2 Name *<input data-l2-name defaultValue={child.name} required placeholder="e.g. Galaxy Projector"/></label>
                  <label>Alias / URL Slug<input data-l2-slug defaultValue={child.slug} placeholder="auto-created-from-name"/></label>
                  <label>Sort Order<input data-l2-order type="number" defaultValue={child.sort_order||0}/></label>
                  <label className="check"><input data-l2-published type="checkbox" defaultChecked={child.published!==false}/> Published</label>
                </div>
                <button type="button" className="danger" data-l2-remove>Remove L2</button>
              </div>)}
            </div>
            <div className="admin-row-actions l2-actions">
              <button type="button" className="btn-secondary" data-l2-add>+ L2 category</button>
              <button className="btn-primary">Save L2</button>
            </div>
          </form>
        </details>;
      })}
    </div>

    <script dangerouslySetInnerHTML={{__html:`
(function(){
  var forms=document.querySelectorAll('[data-l2-form]');
  Array.prototype.forEach.call(forms,function(form){
    if(form.dataset.bound)return;form.dataset.bound='1';
    var hidden=form.querySelector('[data-l2-json]');
    function rowHtml(){
      return '<div class="l2-row" data-l2-row>'+
        '<input type="hidden" data-l2-id value=""/>'+
        '<div class="admin-form-grid">'+
          '<label>L2 Name *<input data-l2-name required placeholder="e.g. Galaxy Projector"/></label>'+
          '<label>Alias / URL Slug<input data-l2-slug placeholder="auto-created-from-name"/></label>'+
          '<label>Sort Order<input data-l2-order type="number" value="0"/></label>'+
          '<label class="check"><input data-l2-published type="checkbox" checked/> Published</label>'+
        '</div>'+
        '<button type="button" class="danger" data-l2-remove>Remove L2</button></div>';
    }
    function serialize(){
      var rows=[];
      Array.prototype.forEach.call(form.querySelectorAll('[data-l2-row]'),function(r){
        var name=r.querySelector('[data-l2-name]');
        if(!name||!name.value.trim())return;
        rows.push({
          id:(r.querySelector('[data-l2-id]')||{}).value||'',
          name:name.value.trim(),
          slug:(r.querySelector('[data-l2-slug]')||{}).value||'',
          sort_order:Number((r.querySelector('[data-l2-order]')||{}).value||0)||0,
          published:!!(r.querySelector('[data-l2-published]')||{}).checked
        });
      });
      if(hidden)hidden.value=JSON.stringify(rows);
    }
    form.addEventListener('submit',serialize);
    form.addEventListener('click',function(e){
      var t=e.target;if(!t||!t.hasAttribute)return;
      if(t.hasAttribute('data-l2-add')){
        var box=form.querySelector('[data-l2-rows]');if(!box)return;
        box.insertAdjacentHTML('beforeend',rowHtml());
      }else if(t.hasAttribute('data-l2-remove')){
        var row=t.closest('[data-l2-row]');if(row)row.remove();
      }
    });
  });
})();
`}}/>
  </>
}
