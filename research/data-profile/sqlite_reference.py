"""DBX-47 reference experiment with CPython SQLite, not a Kova driver."""
import sqlite3, tempfile, pathlib, tracemalloc
BUDGET=64*1024

def stream(conn, expected):
    cursor=conn.execute('select id, payload from data order by id')
    batch=[]; used=0; peak=0; count=0; first=None
    tracemalloc.start()
    try:
        for row in cursor:
            # This is an application payload ledger, not total process RSS.
            charge=8+len(row[1])
            assert charge<=BUDGET
            if used+charge>BUDGET:
                if first is None: first=count
                assert used<=BUDGET
                batch.clear(); used=0
            batch.append(row); used+=charge; peak=max(peak,used)
            count+=1; assert row[0]==count
        assert count==expected and first is not None and first<expected
        assert peak<=BUDGET
        memory=tracemalloc.get_traced_memory()[1]
        return count,first,peak,memory
    finally:
        cursor.close(); tracemalloc.stop()

with tempfile.TemporaryDirectory() as tmp:
    conn=sqlite3.connect(pathlib.Path(tmp)/'fixture.db')
    conn.execute('create table data(id integer primary key, payload blob not null)')
    for rows,width in [(10000,32),(100000,32),(10000,4096)]:
        conn.execute('delete from data')
        conn.executemany('insert into data values (?,?)',((i,b'x'*width) for i in range(1,rows+1)))
        conn.commit()
        count,first,peak,memory=stream(conn,rows)
        print(f'rows={count} width={width} first_batch={first} ledger_peak={peak} python_peak={memory}')
    conn.execute('create table exact(i integer, d text, b blob, n text)')
    values=(-(1<<63),'12345678901234567890.00001',b'\x00\xff',None)
    conn.execute('insert into exact values(?,?,?,?)',values); conn.commit()
    assert conn.execute('select i,d,b,n from exact').fetchone()==values
    conn.execute('begin'); conn.execute('insert into exact values(1,\'rollback\',X\'01\',NULL)')
    conn.rollback(); assert conn.execute('select count(*) from exact').fetchone()==(1,)
    ticks=[0]
    def cancel():
        ticks[0]+=1
        return ticks[0]>=5
    conn.set_progress_handler(cancel,100)
    try:
        conn.execute('select count(*) from data a cross join data b').fetchone()
        raise AssertionError('expected interrupt')
    except sqlite3.OperationalError as err:
        assert err.sqlite_errorcode==sqlite3.SQLITE_INTERRUPT
    finally: conn.set_progress_handler(None,0)
    assert conn.execute('select count(*) from exact').fetchone()==(1,)
    assert not conn.in_transaction
    conn.close()
    print(f'PASS SQLite {sqlite3.sqlite_version}: exact signed i64/text decimal/blob/NULL, rollback, interrupt, connection reusable')
